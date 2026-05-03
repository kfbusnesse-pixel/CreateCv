import nodemailer from 'nodemailer';
import logger from './logger.js';

let transporter = null;
let triedInit = false;

function getTransporter() {
  if (transporter || triedInit) return transporter;
  triedInit = true;

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    logger.warn('GMAIL_USER / GMAIL_APP_PASSWORD not set — emails will not be sent (messages still saved in DB)');
    return null;
  }
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
  return transporter;
}

export async function sendMail({ to, subject, text, html, replyTo }) {
  const t = getTransporter();
  if (!t) return { sent: false, reason: 'mailer-not-configured' };

  const from = process.env.GMAIL_USER;
  try {
    const info = await t.sendMail({ from: `"CurriculAI" <${from}>`, to, subject, text, html, replyTo });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    logger.error('sendMail error:', err.message);
    return { sent: false, reason: err.message };
  }
}
