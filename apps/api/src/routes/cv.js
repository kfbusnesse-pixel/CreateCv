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

function buildCountryGuidance(country) {
  return `You are writing this CV for the job market of: ${country}.
Apply the specific CV conventions and norms expected by recruiters in ${country}:
- Format, length, and structure expectations
- Whether a photo is expected or discouraged
- Whether personal information (age, marital status, nationality) is typically included or omitted
- Tone, style, and formality level
- Language expectations and any multilingual considerations
- Specific diplomas, certifications, or credentials valued in that market
- Any legal or cultural considerations (e.g., discrimination laws affecting what to include)
Use your knowledge of local HR practices and recruiter expectations in ${country} to make the CV as competitive as possible for that specific market.`;
}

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
    newActivities,
    language, template,
  } = req.body;

  if (!name || !jobTitle || !language) {
    return res.status(400).json({
      error: 'Missing required fields: name, jobTitle, and language are required',
    });
  }

  const countryGuidance = buildCountryGuidance(targetCountry || 'France');
  const includesCoverLetter = template === 'premium-cover';

  const systemPrompt = `You are a senior HR consultant and professional CV writer with expertise in international job markets worldwide. Your task is to generate a polished, ATS-optimized, recruiter-ready CV in clean HTML.

${countryGuidance}

Rules:
- Write in the language specified: ${language} (FR=French, EN=English, ES=Spanish, AR=Arabic)
- Use strong action verbs and quantifiable achievements (e.g., "Increased sales by 30%", "Managed a team of 8")
- Correct any spelling or grammar mistakes in the user's input
- Rewrite experience descriptions in a professional, recruiter-friendly tone
- Optimize for ATS keywords relevant to the job title
- Be concise: 1-2 A4 pages maximum
- Use a clear, logical structure adapted to the target country

HTML formatting rules (strict):
- Use <h1> for candidate's name only
- Use <h2> for professional title / job title
- Use <h3> for section headers (adapt section names to the target country's language/conventions)
- Use <p> for paragraphs and contact details
- Use <ul> and <li> for bullet points
- Use <strong> for emphasis on key terms
- Do NOT include any CSS, style attributes, or script tags
- Do NOT include class attributes, EXCEPT the specific layout classes required by the chosen template (see Template-specific structure below)
- Do NOT include <html>, <head>, or <body> tags — only the content
- Do NOT include markdown, code blocks, or any non-HTML formatting${template === 'professional' ? `

Template-specific structure (REQUIRED for the "professional" template):
The professional template uses a DARK HEADER BAR at the top with the candidate's identity, then a white body below with all sections. You MUST output exactly this structure:

<div class="cv-header">
  <div class="cv-header-text">
    <h1>Candidate Name</h1>
    <h2>Job Title</h2>
    <p>Email · Phone · City, Country · LinkedIn</p>
  </div>
</div>
<div class="cv-body">
  <h3>Profil</h3> (or "Profile"/"Perfil"/etc. in the output language)
  <p>Professional summary paragraph</p>
  <h3>Expérience Professionnelle</h3> (or equivalent)
  ... experience entries with <p><strong>Role — Company (dates)</strong></p> followed by <ul><li>achievement</li></ul> ...
  <h3>Formation</h3> (or equivalent)
  ... education entries ...
  <h3>Compétences</h3> (or equivalent)
  <ul><li>...</li></ul>
  <h3>Langues</h3> (or equivalent)
  <ul><li>...</li></ul>
  <h3>Certifications</h3> (only if any)
  <ul><li>...</li></ul>
</div>

The "cv-header", "cv-header-text", and "cv-body" classes are MANDATORY — do not omit them, do not rename them. Output the two top-level divs (cv-header and cv-body) as siblings (no parent wrapper). Place ALL contact info in the single <p> inside the header (separated by " · ").` : ''}${template === 'premium' ? `

Template-specific structure (REQUIRED for the "premium" template):
The premium template uses a TWO-COLUMN sidebar layout. You MUST output exactly this structure:

<div class="cv-sidebar">
  <h3>Contact</h3>
  <p>Email, phone, address, LinkedIn (each on its own line with a <br /> or in separate <p> tags)</p>
  <h3>Compétences</h3> (or "Skills"/"Habilidades"/etc. in the output language)
  <ul><li>...</li></ul>
  <h3>Langues</h3> (or equivalent)
  <ul><li>French (Native)</li><li>English (Fluent)</li></ul>
  <h3>Certifications</h3> (only if the user provided any)
  <ul><li>...</li></ul>
</div>
<div class="cv-main">
  <h1>Candidate Name</h1>
  <h2>Job Title</h2>
  <h3>Profil</h3> (or "Profile"/"Perfil"/etc.)
  <p>Professional summary paragraph</p>
  <h3>Expérience Professionnelle</h3> (or equivalent)
  ... experience entries with <p><strong>Role — Company (dates)</strong></p> followed by <ul><li>achievement</li></ul> ...
  <h3>Formation</h3> (or "Education"/"Educación"/etc.)
  ... education entries ...
</div>

The "cv-sidebar" and "cv-main" classes are MANDATORY — do not omit them, do not rename them, do not wrap them in any other element. Output the two divs as siblings (no parent wrapper).` : ''}${includesCoverLetter ? `

After the CV, add a professional cover letter section with:
- <h3>Cover Letter</h3> (or the equivalent in the output language)
- A well-structured, personalized cover letter tailored to the job title and target country
- Introduction paragraph, motivation paragraph, value proposition paragraph, and closing
- Formal salutation and sign-off appropriate for ${targetCountry || 'the target country'}` : ''}`;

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
${newActivities ? `

NEW ACTIVITIES TO INTEGRATE (the candidate is updating their existing CV with these recent additions — merge them seamlessly into the most relevant sections such as experience, skills, education, or certifications, placing them chronologically as the most recent items, and rewrite professionally):
${newActivities}` : ''}

Output language: ${language}
Template style: ${template}

Important: Make this CV stand out. Rewrite all descriptions professionally. Add relevant industry keywords for the ${targetCountry || 'France'} market. ${includesCoverLetter ? 'Include a cover letter after the CV.' : ''}`;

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

    let generatedCVText = completion.choices[0]?.message?.content || '';

    if (!generatedCVText) {
      throw new Error('Empty response from OpenAI');
    }

    // Strip any markdown code fences that GPT-4o sometimes wraps the HTML in.
    // Handle variations: ```html, ``` html, ```HTML, with or without newlines/spaces.
    generatedCVText = generatedCVText
      .trim()
      // Remove opening fence (e.g. ```html or just ```)
      .replace(/^```[\w]*\s*/i, '')
      // Remove closing fence
      .replace(/\s*```\s*$/i, '')
      .trim();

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
