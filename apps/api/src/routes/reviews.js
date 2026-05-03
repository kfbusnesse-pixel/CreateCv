import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import logger from '../utils/logger.js';

const router = Router();

const reviewLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Trop d\'avis envoyés. Réessayez plus tard.' },
  validate: { trustProxy: false },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public: list approved reviews
router.get('/', async (_req, res) => {
  try {
    const r = await query(
      `SELECT id, name, rating, comment, created_at
       FROM reviews WHERE status = 'approved'
       ORDER BY created_at DESC LIMIT 50`,
    );
    res.json({ data: r.rows });
  } catch (err) {
    logger.error('Reviews list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Public: submit a new review (goes to pending)
router.post('/', reviewLimit, async (req, res) => {
  try {
    const { name, email, rating, comment } = req.body || {};
    if (!name || !rating || !comment) {
      return res.status(400).json({ success: false, error: 'Champs requis manquants' });
    }
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.status(400).json({ success: false, error: 'Note invalide (1-5)' });
    }
    if (typeof name !== 'string' || name.length > 80) return res.status(400).json({ success: false, error: 'Nom invalide' });
    if (typeof comment !== 'string' || comment.length < 5 || comment.length > 1000) {
      return res.status(400).json({ success: false, error: 'Commentaire invalide (5 à 1000 caractères)' });
    }
    const cleanEmail = typeof email === 'string' && EMAIL_RE.test(email) ? email.trim().toLowerCase() : null;

    // Auto-approve for now so reviews show immediately. Change to 'pending' if you want moderation.
    const status = process.env.REVIEWS_AUTO_APPROVE === 'false' ? 'pending' : 'approved';

    const insert = await query(
      `INSERT INTO reviews (name, email, rating, comment, ip, status)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [name.trim(), cleanEmail, r, comment.trim(), req.ip, status],
    );
    res.json({ success: true, id: insert.rows[0].id, status });
  } catch (err) {
    logger.error('Review submit error:', err);
    res.status(500).json({ success: false, error: 'Erreur serveur' });
  }
});

// Admin: list all reviews and moderate
router.get('/admin/all', async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.headers['x-admin-token'] !== token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const r = await query(`SELECT * FROM reviews ORDER BY created_at DESC LIMIT 200`);
  res.json({ data: r.rows });
});

router.patch('/admin/:id', async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.headers['x-admin-token'] !== token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { status } = req.body || {};
  if (!['approved', 'pending', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  await query(`UPDATE reviews SET status = $1 WHERE id = $2`, [status, req.params.id]);
  res.json({ success: true });
});

export default router;
