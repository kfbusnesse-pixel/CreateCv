import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../db.js';
import { sendMail } from '../utils/mailer.js';
import logger from '../utils/logger.js';

const router = Router();

const contactLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Trop de messages envoyés. Veuillez réessayer dans 1 heure.' },
  validate: { trustProxy: false },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUPPORT_TO = process.env.SUPPORT_EMAIL || 'kfbusnesse@gmail.com';

router.post('/', contactLimit, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'Champs requis manquants' });
    }
    if (typeof name !== 'string' || name.length > 120) return res.status(400).json({ success: false, error: 'Nom invalide' });
    if (typeof email !== 'string' || !EMAIL_RE.test(email) || email.length > 200) {
      return res.status(400).json({ success: false, error: 'Email invalide' });
    }
    if (typeof message !== 'string' || message.length < 5 || message.length > 5000) {
      return res.status(400).json({ success: false, error: 'Message invalide (5 à 5000 caractères)' });
    }
    const cleanSubject = (typeof subject === 'string' ? subject : '').slice(0, 200);

    const ip = req.ip;
    const ua = (req.headers['user-agent'] || '').slice(0, 300);

    const insert = await query(
      `INSERT INTO contact_messages (name, email, subject, message, ip, user_agent)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [name.trim(), email.trim().toLowerCase(), cleanSubject || null, message.trim(), ip, ua],
    );
    const id = insert.rows[0].id;

    const mailRes = await sendMail({
      to: SUPPORT_TO,
      replyTo: email,
      subject: `[CurriculAI Contact #${id}] ${cleanSubject || 'Nouveau message'}`,
      text: `Nouveau message reçu via le formulaire de contact.

Nom    : ${name}
Email  : ${email}
Sujet  : ${cleanSubject || '(sans sujet)'}

Message :
${message}

— Envoyé depuis le formulaire CurriculAI (id #${id})`,
    });

    if (mailRes.sent) {
      await query(`UPDATE contact_messages SET email_sent = TRUE WHERE id = $1`, [id]);
    }

    res.json({ success: true, id });
  } catch (err) {
    logger.error('Contact submit error:', err);
    res.status(500).json({ success: false, error: 'Erreur serveur' });
  }
});

// Admin: list messages (protected by ADMIN_TOKEN env var)
router.get('/admin/messages', async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.headers['x-admin-token'] !== token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const r = await query(`SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200`);
  res.json({ data: r.rows });
});

export default router;
