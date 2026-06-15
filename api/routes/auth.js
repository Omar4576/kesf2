// ===== KESF API — Auth routes =====
const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const db = require('../data/db');
const { signToken, requireAuth } = require('../middleware/auth');
const { isValidEmail, validatePassword, sanitize, CATEGORY_IDS, CITY_IDS } = require('../middleware/validate');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: (parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MIN) || 15) * 60 * 1000,
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait before trying again.' },
  keyGenerator: (req) => (req.body && req.body.email ? req.body.email.toLowerCase() : req.ip),
});

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    userType: row.user_type,
    phone: row.phone,
    avatar: row.avatar,
    createdAt: row.created_at,
  };
}

// ---- POST /api/auth/register ----
router.post('/register', (req, res) => {
  const { name, email, password, phone, userType } = req.body || {};
  const cleanName = sanitize(name, 100);
  if (cleanName.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email address' });
  const pwErr = validatePassword(password);
  if (pwErr) return res.status(400).json({ error: pwErr });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const id = genId();
  const passwordHash = bcrypt.hashSync(password, 12);
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=ef6f2e&color=fff`;
  const type = userType === 'business' ? 'business' : 'user';

  db.prepare(`INSERT INTO users (id, name, email, password_hash, user_type, phone, avatar) VALUES (?,?,?,?,?,?,?)`)
    .run(id, cleanName, email.toLowerCase(), passwordHash, type, sanitize(phone, 30), avatar);

  if (type === 'business') {
    const { businessName, businessCategory, businessCity, businessAddress, businessPhone, businessWebsite, businessDescription } = req.body || {};
    const cleanBizName = sanitize(businessName, 150);
    if (cleanBizName.length < 2) return res.status(400).json({ error: 'Business name required' });
    const category = CATEGORY_IDS.includes(businessCategory) ? businessCategory : 'restaurant';
    const city = CITY_IDS.includes(businessCity) ? businessCity : 'baku';

    db.prepare(`INSERT INTO businesses (id, owner_id, name, category, city, address, phone, website, description, verified, views) VALUES (?,?,?,?,?,?,?,?,?,0,0)`)
      .run(genId(), id, cleanBizName, category, city, sanitize(businessAddress, 200), sanitize(businessPhone, 30), sanitize(businessWebsite, 200), sanitize(businessDescription, 600));
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = signToken(user);
  res.status(201).json({ token, user: publicUser(user) });
});

// ---- POST /api/auth/login ----
router.post('/login', loginLimiter, (req, res) => {
  const { email, password } = req.body || {};
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

// ---- GET /api/auth/me ----
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let business = null;
  if (user.user_type === 'business') {
    business = db.prepare('SELECT * FROM businesses WHERE owner_id = ?').get(user.id) || null;
  }

  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM reviews WHERE user_id = ?').get(user.id).c;

  res.json({ user: { ...publicUser(user), reviewCount }, business });
});

// ---- PATCH /api/auth/me ----
router.patch('/me', requireAuth, (req, res) => {
  const { name, phone } = req.body || {};
  const updates = [];
  const values = [];
  if (name !== undefined) {
    const cleanName = sanitize(name, 100);
    if (cleanName.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters' });
    updates.push('name = ?'); values.push(cleanName);
  }
  if (phone !== undefined) {
    updates.push('phone = ?'); values.push(sanitize(phone, 30));
  }
  if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });

  values.push(req.user.id);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
});

// ---- POST /api/auth/change-password ----
router.post('/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (!bcrypt.compareSync(currentPassword || '', user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  const pwErr = validatePassword(newPassword);
  if (pwErr) return res.status(400).json({ error: pwErr });

  const newHash = bcrypt.hashSync(newPassword, 12);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
  res.json({ success: true });
});

module.exports = router;
