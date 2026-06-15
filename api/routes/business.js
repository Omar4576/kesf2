// ===== KESF API — Business routes =====
const express = require('express');
const db = require('../data/db');
const { requireAuth, requireBusiness, optionalAuth } = require('../middleware/auth');
const { sanitize, CATEGORY_IDS, CITY_IDS } = require('../middleware/validate');

const router = express.Router();

function businessToJson(row) {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    category: row.category,
    city: row.city,
    address: row.address,
    phone: row.phone,
    website: row.website,
    description: row.description,
    verified: !!row.verified,
    views: row.views,
    createdAt: row.created_at,
  };
}

// ---- GET /api/business/me ----
router.get('/me', requireAuth, requireBusiness, (req, res) => {
  const row = db.prepare('SELECT * FROM businesses WHERE owner_id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ error: 'Business profile not found' });
  res.json({ business: businessToJson(row) });
});

// ---- PATCH /api/business/me ----
router.patch('/me', requireAuth, requireBusiness, (req, res) => {
  const row = db.prepare('SELECT * FROM businesses WHERE owner_id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ error: 'Business profile not found' });

  const { name, category, city, address, phone, website, description } = req.body || {};
  const updates = [];
  const values = [];

  if (name !== undefined) {
    const clean = sanitize(name, 150);
    if (clean.length < 2) return res.status(400).json({ error: 'Business name is required' });
    updates.push('name = ?'); values.push(clean);
  }
  if (category !== undefined) {
    if (!CATEGORY_IDS.includes(category)) return res.status(400).json({ error: 'Invalid category' });
    updates.push('category = ?'); values.push(category);
  }
  if (city !== undefined) {
    if (!CITY_IDS.includes(city)) return res.status(400).json({ error: 'Invalid city' });
    updates.push('city = ?'); values.push(city);
  }
  if (address !== undefined) { updates.push('address = ?'); values.push(sanitize(address, 200)); }
  if (phone !== undefined) { updates.push('phone = ?'); values.push(sanitize(phone, 30)); }
  if (website !== undefined) { updates.push('website = ?'); values.push(sanitize(website, 200)); }
  if (description !== undefined) { updates.push('description = ?'); values.push(sanitize(description, 600)); }

  if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });

  values.push(req.user.id);
  db.prepare(`UPDATE businesses SET ${updates.join(', ')} WHERE owner_id = ?`).run(...values);

  const updated = db.prepare('SELECT * FROM businesses WHERE owner_id = ?').get(req.user.id);
  res.json({ business: businessToJson(updated) });
});

// ---- POST /api/business/:id/view ----
// Increments a business's profile view counter. Public, lightly rate-limited by
// the absence of auth — intended to be called once per page load from the frontend.
router.post('/:id/view', optionalAuth, (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT id FROM businesses WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Business not found' });
  db.prepare('UPDATE businesses SET views = views + 1 WHERE id = ?').run(id);
  res.json({ success: true });
});

module.exports = router;
