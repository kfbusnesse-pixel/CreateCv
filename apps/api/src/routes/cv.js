import express from 'express';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const cvRouter = express.Router();

function getOpenAIClient() {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;

  if (!apiKey) {
    return null;
  }

  return new OpenAI({
    apiKey,
    ...(baseURL && { baseURL }),
  });
}

cvRouter.post('/', async (req, res) => {
  const openai = getOpenAIClient();

  if (!openai) {
    return res.status(503).json({
      success: false,
      error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to your environment variables.',
    });
  }

  const { name, jobTitle, experience, skills, education, languages, language } = req.body;

  if (!name || !jobTitle || !language) {
    return res.status(400).json({
      error: 'Missing required fields: name, jobTitle, and language are required',
    });
  }

  const systemPrompt = `You are an expert HR professional and CV writer. Generate a professional, well-structured CV based on the user's information. The CV should be clear, impactful, and optimized for recruiters. Use action verbs, quantifiable results, and professional language.

Format the CV as clean HTML using semantic tags only:
- Use <h1> for the candidate's name
- Use <h2> for the job title / professional title
- Use <h3> for section headers (Professional Profile, Professional Experience, Skills, Education, Languages)
- Use <p> for paragraphs
- Use <ul> and <li> for bullet point lists
- Use <strong> for emphasis
- Do NOT include any CSS styles, class attributes, or script tags
- Do NOT include <html>, <head>, or <body> tags - just the content

Output the CV content in the requested language (FR/EN/ES/AR). Make it concise, credible, and attractive.`;

  const userMessage = `Please generate a professional CV with the following information:

Name: ${name}
Job Title: ${jobTitle}
Experience: ${experience || 'Not provided'}
Skills: ${skills || 'Not provided'}
Education: ${education || 'Not provided'}
Languages: ${languages || 'Not provided'}
Language for CV: ${language}`;

  logger.info('Generating CV for:', { name, jobTitle, language });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_completion_tokens: 2048,
    });

    const generatedCVText = completion.choices[0]?.message?.content || '';

    if (!generatedCVText) {
      throw new Error('Failed to generate CV: Empty response from OpenAI');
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
