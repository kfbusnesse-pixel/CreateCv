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
import { WebhookHandlers } from './webhookHandlers.js';
import { getStripeSync } from './stripeClient.js';
import { runMigrations } from 'stripe-replit-sync';
import { initAppSchema } from './db.js';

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
        // Allow framing by external tools (e.g. Facebook Event Configuration Tool)
        frameguard: false,
        crossOriginEmbedderPolicy: false,
        crossOriginOpenerPolicy: false,
}));
app.use(cors({
        origin: process.env.CORS_ORIGIN || '*',
        credentials: true,
}));
app.use(morgan('combined'));
app.use(globalRateLimit);

// Stripe webhook — MUST be registered before express.json() to receive raw Buffer
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];
    if (!signature) return res.status(400).json({ error: 'Missing stripe-signature' });
    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;
      await WebhookHandlers.processWebhook(req.body, sig);
      res.status(200).json({ received: true });
    } catch (error) {
      logger.error('Webhook error:', error.message);
      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

app.use(express.json({ limit: BodyLimit }));
app.use(express.urlencoded({ extended: true, limit: BodyLimit }));

// API routes — accessible at /api (production + dev frontend) and /hcgi/api (legacy)
app.use('/api', routes());
app.use('/hcgi/api', routes());

// Serve the built React frontend whenever the dist exists (production)
const staticPath = path.resolve(__dirname, '../../../dist/apps/web');
if (fs.existsSync(staticPath)) {
        app.use(express.static(staticPath));
        app.get(/^\/(?!api(?:\/|$)|hcgi(?:\/|$)).*/, (req, res) => {
                res.sendFile(path.join(staticPath, 'index.html'));
        });
        logger.info(`Serving static files from ${staticPath}`);
} else if (isProd) {
        logger.warn('Static build not found. Run: npm run build --prefix apps/web');
}

app.use(errorMiddleware);

app.use((req, res) => {
        res.status(404).json({ error: 'Route not found' });
});

const port = process.env.PORT || 3001;

async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    logger.warn('DATABASE_URL not set — skipping Stripe initialization');
    return;
  }
  try {
    logger.info('Initializing Stripe schema...');
    await runMigrations({ databaseUrl, schema: 'stripe' });
    logger.info('Stripe schema ready');

    const stripeSync = await getStripeSync();
    const webhookBaseUrl = process.env.REPLIT_DOMAINS
      ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
      : `http://localhost:${port}`;

    await stripeSync.findOrCreateManagedWebhook(`${webhookBaseUrl}/api/stripe/webhook`);
    logger.info('Stripe webhook configured');

    stripeSync.syncBackfill()
      .then(() => logger.info('Stripe data synced'))
      .catch(err => logger.error('Stripe sync error:', err));
  } catch (err) {
    logger.error('Stripe init failed (continuing without payments):', err.message);
  }
}

await initStripe();
try { await initAppSchema(); } catch (err) { logger.error('App schema init failed:', err.message); }

app.listen(port, '0.0.0.0', () => {
        logger.info(`🚀 CurriculAI server running on port ${port}`);
});

export default app;