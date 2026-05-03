import { Router } from 'express';
import healthCheck from './health-check.js';
import cvRouter from './cv.js';
import extractRouter from './extract-cv.js';
import stripeRouter from './stripe.js';
import { aiRateLimit } from '../middleware/ai-rate-limit.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.use('/generate-cv', aiRateLimit, cvRouter);
    router.use('/extract-cv', aiRateLimit, extractRouter);
    router.use('/stripe', stripeRouter);

    return router;
};
