import { Router } from 'express';
import healthCheck from './health-check.js';
import cvRouter from './cv.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.use('/generate-cv', cvRouter);

    return router;
};
