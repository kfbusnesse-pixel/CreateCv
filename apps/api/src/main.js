import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import routes from './routes/index.js';
import { errorMiddleware } from './middleware/error.js';
import { globalRateLimit } from './middleware/global-rate-limit.js';
import logger from './utils/logger.js';
import { BodyLimit } from './constants/common.js';

const app = express();
const isProd = process.env.NODE_ENV === 'production';

app.set('trust proxy', true);

process.on('uncaughtException', (error) => {
        logger.error('Uncaught exception:', error);
});
  
process.on('unhandledRejection', (reason, promise) => {
        logger.error('Unhandled rejection at:', promise, 'reason:', reason);
});

process.on('SIGINT', async () => {
        logger.info('Interrupted');
        process.exit(0);
});

process.on('SIGTERM', async () => {
        logger.info('SIGTERM signal received');
        await new Promise(resolve => setTimeout(resolve, 3000));
        logger.info('Exiting');
        process.exit();
});

app.use(helmet({
        contentSecurityPolicy: false,
}));
app.use(cors({
        origin: process.env.CORS_ORIGIN || '*',
        credentials: true,
}));
app.use(morgan('combined'));
app.use(globalRateLimit);
app.use(express.json({ limit: BodyLimit }));
app.use(express.urlencoded({ extended: true, limit: BodyLimit }));

// API routes — accessible at /hcgi/api (production) and / (dev proxy)
app.use('/hcgi/api', routes());
app.use('/', routes());

// In production: serve the built React frontend
if (isProd) {
        const staticPath = path.resolve(__dirname, '../../../dist/apps/web');
        if (fs.existsSync(staticPath)) {
                app.use(express.static(staticPath));
                app.get('*', (req, res) => {
                        res.sendFile(path.join(staticPath, 'index.html'));
                });
                logger.info(`Serving static files from ${staticPath}`);
        } else {
                logger.warn('Static build not found. Run: npm run build --prefix apps/web');
        }
}

app.use(errorMiddleware);

app.use((req, res) => {
        res.status(404).json({ error: 'Route not found' });
});

const port = process.env.PORT || 3001;

app.listen(port, () => {
        logger.info(`🚀 CurriculAI server running on http://localhost:${port}`);
});

export default app;