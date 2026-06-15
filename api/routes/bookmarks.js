// ===== KESF API — Bookmarks routes =====
const express = require('express');
const db = require('../data/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ---- GET /api/bookmarks ----
router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT place_id FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ placeIds: rows.map(r => r.place_id) });
});

// ---- POST /api/bookmarks/:placeId/toggle ----
router.post('/:placeId/toggle', requireAuth, (req, res) => {
  const placeId = parseInt(req.params.placeId, 10);
  if (Number.isNaN(placeId)) return res.status(400).json({ error: 'Invalid place id' });

  const existing = db.prepare('SELECT 1 FROM bookmarks WHERE user_id = ? AND place_id = ?').get(req.user.id, placeId);
  if (existing) {
    db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND place_id = ?').run(req.user.id, placeId);
    return res.json({ bookmarked: false });
  }
  db.prepare('INSERT INTO bookmarks (user_id, place_id) VALUES (?,?)').run(req.user.id, placeId);
  res.json({ bookmarked: true });
});

module.exports = router;
