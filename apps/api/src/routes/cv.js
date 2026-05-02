import express from 'express';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const cvRouter = express.Router();

function getOpenAIClient() {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  if (!apiKey) return null;
  return new OpenAI({ apiKey, ...(baseURL && { baseURL }) });
}

const COUNTRY_CONTEXT = {
  'Suisse': 'Switzerland (Swiss/French-speaking market). CVs here are typically 1-2 pages, include a professional photo is optional but accepted, and must be concise. Highlight multilingual abilities (French, German, English). Mention Swiss or EU work permit if relevant. Adapt tone to be formal and precise.',
  'France': 'France. French CVs are typically 1 page for junior, 2 pages for senior profiles. No mention of age, marital status, or religion. Photo optional (not required by law). Use formal French vocabulary. Highlight grandes écoles or specific French diplomas if applicable. Focus on quantifiable achievements.',
  'Luxembourg': 'Luxembourg. Multilingual environment — French, German, English all valued. Mention language proficiencies clearly. EU citizenship or valid work permit is important. CVs are similar to French format, 1-2 pages, formal tone.',
  'Canada': 'Canada. North American format preferred. Typically 1-2 pages. No photo required (and usually omitted). No personal details (age, gender, nationality). Focus on action verbs and quantifiable achievements. Tailor to the Quebec market if French, otherwise English. Skills-based format preferred.',
};

cvRouter.post('/', async (req, res) => {
  const openai = getOpenAIClient();

  if (!openai) {
    return res.status(503).json({
      success: false,
      error: 'OpenAI API key not configured.',
    });
  }

  const {
    name, email, phone, address, linkedin,
    jobTitle, targetCountry, summary,
    experience, skills, education,
    languages, certifications,
    language, template,
  } = req.body;

  if (!name || !jobTitle || !language) {
    return res.status(400).json({
      error: 'Missing required fields: name, jobTitle, and language are required',
    });
  }

  const countryGuidance = COUNTRY_CONTEXT[targetCountry] || COUNTRY_CONTEXT['France'];
  const includesCoverLetter = template === 'premium-cover';

  const systemPrompt = `You are a senior HR consultant and professional CV writer specializing in the European and Canadian job markets. Your task is to generate a polished, ATS-optimized, recruiter-ready CV in clean HTML.

Target market: ${countryGuidance}

Rules:
- Write in the language specified: ${language} (FR=French, EN=English, ES=Spanish, AR=Arabic)
- Use strong action verbs and quantifiable achievements (e.g., "Increased sales by 30%", "Managed a team of 8")
- Correct any spelling or grammar mistakes in the user's input
- Rewrite experience descriptions in a professional, recruiter-friendly tone
- Optimize for ATS keywords relevant to the job title
- Be concise: 1-2 A4 pages maximum
- Use a clear, logical structure

HTML formatting rules (strict):
- Use <h1> for candidate's name only
- Use <h2> for professional title / job title
- Use <h3> for section headers (Profil professionnel, Expérience professionnelle, Compétences, Formation, Langues, Certifications, etc.)
- Use <p> for paragraphs and contact details
- Use <ul> and <li> for bullet points
- Use <strong> for emphasis on key terms
- Do NOT include any CSS, class attributes, style attributes, or script tags
- Do NOT include <html>, <head>, or <body> tags — only the content
- Do NOT include markdown, code blocks, or any non-HTML formatting${includesCoverLetter ? `

After the CV, add a professional cover letter section with:
- <h3>Lettre de motivation</h3> (or translated equivalent)
- A well-structured, personalized cover letter tailored to the job title and target country
- Introduction paragraph, motivation paragraph, value proposition paragraph, and closing
- Formal salutation and sign-off` : ''}`;

  const contactParts = [
    email && `Email: ${email}`,
    phone && `Phone: ${phone}`,
    address && `Location: ${address}`,
    linkedin && `LinkedIn: ${linkedin}`,
  ].filter(Boolean).join(' | ');

  const userMessage = `Please generate a professional CV for:

Name: ${name}
${contactParts ? `Contact: ${contactParts}` : ''}
Target Job Title: ${jobTitle}
Target Country/Market: ${targetCountry || 'France'}
${summary ? `Professional Summary (user input): ${summary}` : ''}
${experience ? `Professional Experience: ${experience}` : ''}
${education ? `Education: ${education}` : ''}
${skills ? `Skills: ${skills}` : ''}
${languages ? `Languages: ${languages}` : ''}
${certifications ? `Certifications/Permits: ${certifications}` : ''}

Output language: ${language}
Template style: ${template}

Important: Make this CV stand out. Rewrite all descriptions professionally. Add relevant industry keywords. ${includesCoverLetter ? 'Include a cover letter after the CV.' : ''}`;

  logger.info('Generating CV for:', { name, jobTitle, targetCountry, language, template });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_completion_tokens: includesCoverLetter ? 3500 : 2500,
    });

    const generatedCVText = completion.choices[0]?.message?.content || '';

    if (!generatedCVText) {
      throw new Error('Empty response from OpenAI');
    }

    logger.info('CV generated successfully for:', name);

    res.json({
      success: true,
      cv: generatedCVText,
    });
  } catch (error) {
    logger.error('CV generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate CV',
    });
  }
});

export default cvRouter;
