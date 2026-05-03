import pg from 'pg';
import logger from './utils/logger.js';

const { Pool } = pg;

let pool = null;

export function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    pool.on('error', (err) => logger.error('Postgres pool error:', err.message));
  }
  return pool;
}

export async function query(text, params) {
  const p = getPool();
  return p.query(text, params);
}

export async function initAppSchema() {
  if (!process.env.DATABASE_URL) {
    logger.warn('DATABASE_URL not set — skipping app schema init');
    return;
  }
  await query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id          SERIAL PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      subject     TEXT,
      message     TEXT NOT NULL,
      ip          TEXT,
      user_agent  TEXT,
      email_sent  BOOLEAN DEFAULT FALSE,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_messages (created_at DESC);

    CREATE TABLE IF NOT EXISTS reviews (
      id          SERIAL PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT,
      rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment     TEXT NOT NULL,
      ip          TEXT,
      status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON reviews (status, created_at DESC);
  `);
  logger.info('App schema ready (contact_messages, reviews)');
}
