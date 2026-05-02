import express from 'express';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const cvRouter = express.Router();

let openai = null;

// Initialize OpenAI client only if API key is available
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else {
  logger.warn('OpenAI API key not configured. CV generation will not be available.');
}

cvRouter.post('/', async (req, res) => {
  // Check if OpenAI client is initialized
  if (!openai) {
    return res.status(503).json({
      success: false,
      error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to your environment variables.',
    });
  }

  const { name, jobTitle, experience, skills, education, languages, language } = req.body;

  // Validate required fields
  if (!name || !jobTitle || !language) {
    return res.status(400).json({
      error: 'Missing required fields: name, jobTitle, and language are required',
    });
  }

  const systemPrompt = `You are an expert HR professional and CV writer. Generate a professional, well-structured CV based on the user's information. The CV should be clear, impactful, and optimized for recruiters. Use action verbs, quantifiable results, and professional language. Format the CV with clear sections: Professional Title, Professional Profile, Professional Experience, Skills, Education, Languages. Output the CV in the requested language (FR/EN/ES/AR). Make it concise, credible, and attractive.`;

  const userMessage = `Please generate a professional CV with the following information:

Name: ${name}
Job Title: ${jobTitle}
Experience: ${experience || 'Not provided'}
Skills: ${skills || 'Not provided'}
Education: ${education || 'Not provided'}
Languages: ${languages || 'Not provided'}
Language for CV: ${language}`;

  logger.info('Generating CV for:', { name, jobTitle, language });

  const message = await openai.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 2048,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: userMessage,
      },
    ],
  });

  const generatedCVText = message.content[0].type === 'text' ? message.content[0].text : '';

  if (!generatedCVText) {
    throw new Error('Failed to generate CV: Empty response from OpenAI');
  }

  logger.info('CV generated successfully for:', name);

  res.json({
    success: true,
    cv: generatedCVText,
  });
});

export default cvRouter;