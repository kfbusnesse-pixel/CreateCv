import rateLimit from 'express-rate-limit';

// Stricter rate limit for AI endpoints (which cost money per request).
// Allows 5 requests per minute per IP for /generate-cv and /extract-cv.
export const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Trop de requêtes. Veuillez patienter une minute avant de réessayer.',
  },
  validate: { trustProxy: false },
});
