import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import logger from '../utils/logger.js';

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

async function extractWithVision(openai, imageBase64, mimeType) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: EXTRACTION_SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
              detail: 'high',
            },
          },
          {
            type: 'text',
            text: 'Extract all CV information from this image and return the JSON object as instructed.',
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
      rawResult = await extractWithVision(openai, base64, mimetype);

    } else if (mimetype === 'application/pdf') {
      // PDF text extraction then GPT
      const pdfData = await pdfParse(buffer);
      const text = pdfData.text.trim();
      if (!text || text.length < 20) {
        // Scanned / image-only PDF — not supported by vision API
        return res.status(422).json({
          success: false,
          error: 'Ce PDF est scanné (image) et ne contient pas de texte extractible. Veuillez convertir votre CV en PDF texte, ou prendre une capture d\'écran (PNG/JPG) de votre CV.',
        });
      }
      rawResult = await extractWithText(openai, text);

    } else if (mimetype === 'text/plain') {
      const text = buffer.toString('utf-8');
      rawResult = await extractWithText(openai, text);

    } else {
      return res.status(400).json({ success: false, error: 'Unsupported file type.' });
    }

    const data = parseExtractedJSON(rawResult);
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
