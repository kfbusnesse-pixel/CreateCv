import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import logger from '../utils/logger.js';

// Extract embedded JPEG images directly from a PDF buffer — no external tool required.
// html2pdf.js embeds the rendered canvas as a JPEG XObject inside the PDF.
// We scan the raw bytes for JPEG SOI (FF D8 FF) … EOI (FF D9) markers.
function extractJpegsFromPdfBuffer(buffer) {
  const jpegs = [];
  let i = 0;
  while (i < buffer.length - 2) {
    if (buffer[i] === 0xFF && buffer[i + 1] === 0xD8 && buffer[i + 2] === 0xFF) {
      // Found JPEG SOI — scan forward for EOI (FF D9)
      let j = i + 2;
      while (j < buffer.length - 1) {
        if (buffer[j] === 0xFF && buffer[j + 1] === 0xD9) {
          const jpeg = buffer.slice(i, j + 2);
          // Only keep images that are at least 20 KB (avoids tiny thumbnails/previews)
          if (jpeg.length >= 20 * 1024) {
            jpegs.push(jpeg);
          }
          i = j + 2;
          break;
        }
        j++;
      }
      if (j >= buffer.length - 1) break;
    } else {
      i++;
    }
  }
  return jpegs;
}

// Convert a PDF buffer to PNG page images using poppler's pdftoppm (fallback for
// scanned PDFs on environments where pdftoppm is in PATH).
async function pdfBufferToPngs(buffer, maxPages = 2) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cvpdf-'));
  const inFile = path.join(tmpDir, 'in.pdf');
  const outPrefix = path.join(tmpDir, 'page');
  await fs.writeFile(inFile, buffer);
  try {
    await new Promise((resolve, reject) => {
      const p = spawn('pdftoppm', ['-png', '-r', '120', '-l', String(maxPages), inFile, outPrefix]);
      let stderr = '';
      p.stderr.on('data', (d) => { stderr += d.toString(); });
      p.on('error', reject);
      p.on('close', (code) => code === 0 ? resolve() : reject(new Error(`pdftoppm exited ${code}: ${stderr}`)));
      setTimeout(() => { try { p.kill(); } catch {} reject(new Error('pdftoppm timed out')); }, 20000);
    });
    const files = (await fs.readdir(tmpDir))
      .filter((f) => f.startsWith('page') && f.endsWith('.png'))
      .sort();
    const images = [];
    for (const f of files) {
      images.push(await fs.readFile(path.join(tmpDir, f)));
    }
    return images;
  } finally {
    fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

const extractRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'application/pdf',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload an image, PDF, or text file.'));
    }
  },
});

function getOpenAIClient() {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  if (!apiKey) return null;
  return new OpenAI({ apiKey, ...(baseURL && { baseURL }) });
}

const EXTRACTION_SYSTEM_PROMPT = `You are an expert CV parser. Extract all personal and professional information from the provided CV content.

Return ONLY a valid JSON object with these exact keys (use empty string "" if information is not found):
{
  "name": "Full name of the candidate",
  "email": "Email address",
  "phone": "Phone number",
  "address": "City, Country or full address",
  "linkedin": "LinkedIn URL or profile handle",
  "jobTitle": "Current or most recent job title / desired position",
  "summary": "Professional summary or objective statement",
  "experience": "All work experience — list companies, roles, dates, and key responsibilities",
  "education": "All education — degrees, schools, years",
  "skills": "Technical and soft skills as comma-separated list",
  "languages": "Languages spoken with levels e.g. French (Native), English (Fluent)",
  "certifications": "Certifications, permits, licences"
}

Rules:
- Output ONLY the JSON object — no markdown, no code blocks, no explanation
- Preserve original text where possible, just organize it
- If the document contains a cover letter too, extract CV info only
- Detect the language automatically and return content in the same language`;

async function extractWithVision(openai, images) {
  // images: Array<{ base64: string, mimeType: string }>
  const imageParts = images.map((img) => ({
    type: 'image_url',
    image_url: {
      url: `data:${img.mimeType};base64,${img.base64}`,
      detail: 'high',
    },
  }));
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          ...imageParts,
          {
            type: 'text',
            text: images.length > 1
              ? 'Extract all CV information from these page images (in order) and return the JSON object as instructed.'
              : 'Extract all CV information from this image and return the JSON object as instructed.',
          },
        ],
      },
    ],
    max_completion_tokens: 1500,
  });
  return completion.choices[0]?.message?.content || '{}';
}

async function extractWithText(openai, text) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: EXTRACTION_SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: `Extract all CV information from the following text and return the JSON object as instructed:\n\n${text}`,
      },
    ],
    max_completion_tokens: 1500,
  });
  return completion.choices[0]?.message?.content || '{}';
}

function parseExtractedJSON(raw) {
  let text = raw.trim();
  // Strip markdown code blocks if present
  text = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();
  try {
    return JSON.parse(text);
  } catch {
    logger.warn('Failed to parse extracted JSON, returning empty object');
    return {};
  }
}

// Convert any AI-returned value to a plain string.
// The model sometimes returns arrays of objects instead of flat strings.
function fieldToString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (typeof item === 'string') return item;
      if (typeof item === 'object' && item !== null) {
        // Try to build a readable line from common CV object keys
        const parts = [];
        const role = item.role || item.title || item.position || item.poste || item.fonction || '';
        const company = item.company || item.employer || item.entreprise || item.organization || '';
        const dates = item.dates || item.period || item.duration || item.période || item.date || '';
        const description = item.description || item.responsibilities || item.achievements ||
          item.details || item.tâches || item.missions || '';
        const degree = item.degree || item.diploma || item.diplôme || item.qualification || '';
        const school = item.school || item.institution || item.university || item.établissement || item.école || '';

        if (role && company) parts.push(`${role} — ${company}`);
        else if (role) parts.push(role);
        else if (company) parts.push(company);
        else if (degree && school) parts.push(`${degree} — ${school}`);
        else if (degree) parts.push(degree);
        else if (school) parts.push(school);

        if (dates) parts.push(`(${dates})`);

        if (description) {
          if (Array.isArray(description)) {
            parts.push(description.map((d) => `• ${d}`).join('\n'));
          } else {
            parts.push(description);
          }
        }

        // Fallback: if nothing matched, dump all values
        if (!parts.length) {
          return Object.values(item)
            .map((v) => (Array.isArray(v) ? v.join(', ') : String(v)))
            .filter(Boolean)
            .join(' | ');
        }
        return parts.join('\n');
      }
      return String(item);
    }).join('\n\n');
  }
  if (typeof value === 'object') {
    return Object.values(value)
      .map((v) => (Array.isArray(v) ? v.join(', ') : String(v)))
      .filter(Boolean)
      .join('\n');
  }
  return String(value);
}

// Ensure all string fields are actual strings (AI may return arrays/objects)
function sanitizeExtracted(data) {
  const stringFields = ['name', 'email', 'phone', 'address', 'linkedin', 'jobTitle',
    'summary', 'experience', 'education', 'skills', 'languages', 'certifications'];
  const result = { ...data };
  for (const field of stringFields) {
    if (result[field] !== undefined) {
      result[field] = fieldToString(result[field]);
    }
  }
  return result;
}

extractRouter.post('/', upload.single('cvFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded.' });
  }

  const openai = getOpenAIClient();
  if (!openai) {
    return res.status(503).json({ success: false, error: 'AI service not configured.' });
  }

  const { mimetype, buffer } = req.file;
  logger.info('Extracting CV from file:', { mimetype, size: buffer.length });

  try {
    let rawResult;

    if (mimetype.startsWith('image/')) {
      // Vision extraction
      const base64 = buffer.toString('base64');
      rawResult = await extractWithVision(openai, [{ base64, mimeType: mimetype }]);

    } else if (mimetype === 'application/pdf') {
      // Strategy:
      // 1. Try pdf-parse text extraction (works for most standard PDFs)
      // 2. If text is too short, try vision OCR via pdftoppm (for scanned / html2pdf PDFs)
      // 3. If vision fails but we have ANY text, use it as last resort
      // 4. Only fail if all three approaches yield nothing usable

      let text = '';
      try {
        const pdfData = await pdfParse(buffer);
        text = (pdfData.text || '').trim();
        logger.info('pdf-parse extracted text length:', text.length);
      } catch (e) {
        logger.warn('pdf-parse failed, will try vision fallback:', e.message);
      }

      // Use text directly if it has enough meaningful content
      if (text.length >= 10) {
        logger.info('Using text extraction path');
        rawResult = await extractWithText(openai, text);
      } else {
        // Not enough text — try vision OCR
        logger.info('PDF text too short, trying vision OCR');
        let visionSucceeded = false;

        // --- Path A: extract embedded JPEGs directly (works for html2pdf.js PDFs, no external tool needed) ---
        try {
          const jpegs = extractJpegsFromPdfBuffer(buffer);
          if (jpegs.length > 0) {
            logger.info(`Found ${jpegs.length} embedded JPEG(s) in PDF — using direct extraction`);
            const visionImages = jpegs.slice(0, 2).map((buf) => ({
              base64: buf.toString('base64'),
              mimeType: 'image/jpeg',
            }));
            rawResult = await extractWithVision(openai, visionImages);
            visionSucceeded = true;
            logger.info('Direct JPEG extraction + vision succeeded');
          }
        } catch (e) {
          logger.warn('Direct JPEG extraction failed:', e.message);
        }

        // --- Path B: pdftoppm (for scanned PDFs, only where pdftoppm is available) ---
        if (!visionSucceeded) {
          try {
            const pageImages = await pdfBufferToPngs(buffer, 2);
            if (!pageImages.length) throw new Error('No pages rendered');
            const visionImages = pageImages.map((buf) => ({
              base64: buf.toString('base64'),
              mimeType: 'image/png',
            }));
            rawResult = await extractWithVision(openai, visionImages);
            visionSucceeded = true;
            logger.info('pdftoppm vision OCR succeeded');
          } catch (e) {
            logger.warn('pdftoppm vision OCR failed:', e.message);
          }
        }

        // --- Path C: partial text fallback ---
        if (!visionSucceeded) {
          if (text.length > 0) {
            logger.info('All vision paths failed — using partial text as last resort');
            rawResult = await extractWithText(openai, text);
          } else {
            return res.status(422).json({
              success: false,
              error: 'Impossible d\'extraire ce PDF. Essayez d\'importer une capture d\'écran (PNG/JPG) de votre CV.',
            });
          }
        }
      }

    } else if (mimetype === 'text/plain') {
      const text = buffer.toString('utf-8');
      rawResult = await extractWithText(openai, text);

    } else {
      return res.status(400).json({ success: false, error: 'Unsupported file type.' });
    }

    const raw = parseExtractedJSON(rawResult);
    const data = sanitizeExtracted(raw);
    logger.info('CV extraction successful:', { name: data.name });

    res.json({ success: true, data });

  } catch (error) {
    logger.error('CV extraction error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to extract CV information.',
    });
  }
});

export default extractRouter;
