// ===== KESF API — Contact routes =====
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const db = require('../data/db');
const { isValidEmail, sanitize } = require('../middleware/validate');

const router = express.Router();

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent. Please try again later.' },
});

// ---- POST /api/contact ----
router.post('/', contactLimiter, (req, res) => {
  const { name, email, subject, message } = req.body || {};
  const cleanName = sanitize(name, 100);
  if (cleanName.length < 2) return res.status(400).json({ error: 'Please enter your name' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address' });
  const cleanMessage = sanitize(message, 2000);
  if (cleanMessage.length < 10) return res.status(400).json({ error: 'Message must be at least 10 characters' });

  const id = genId();
  db.prepare('INSERT INTO contact_messages (id, name, email, subject, message) VALUES (?,?,?,?,?)')
    .run(id, cleanName, email.toLowerCase(), sanitize(subject, 50) || 'general', cleanMessage);

  res.status(201).json({ success: true });
});

module.exports = router;
