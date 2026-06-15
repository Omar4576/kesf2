// ===== KESF API — Reviews routes =====
const express = require('express');
const crypto = require('crypto');
const db = require('../data/db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { sanitize } = require('../middleware/validate');

const router = express.Router();

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function reviewToJson(row, currentUserId) {
  const helpfulVote = currentUserId
    ? db.prepare('SELECT 1 FROM review_helpful_votes WHERE review_id = ? AND user_id = ?').get(row.id, currentUserId)
    : null;
  return {
    id: row.id,
    placeId: row.place_id,
    userId: row.user_id,
    userName: row.user_name,
    rating: row.rating,
    text: row.text,
    helpful: row.helpful,
    date: row.created_at,
    helpfulByMe: !!helpfulVote,
  };
}

// ---- GET /api/places/:placeId/reviews ----
router.get('/places/:placeId/reviews', optionalAuth, (req, res) => {
  const placeId = parseInt(req.params.placeId, 10);
  if (Number.isNaN(placeId)) return res.status(400).json({ error: 'Invalid place id' });

  const page = Math.max(1, parseInt(req.query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize) || 5));
  const offset = (page - 1) * pageSize;

  const total = db.prepare('SELECT COUNT(*) AS c FROM reviews WHERE place_id = ?').get(placeId).c;
  const rows = db.prepare('SELECT * FROM reviews WHERE place_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .all(placeId, pageSize, offset);

  const currentUserId = req.user ? req.user.id : null;
  res.json({
    reviews: rows.map(r => reviewToJson(r, currentUserId)),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
});

// ---- GET /api/places/:placeId/reviews/me ----
router.get('/places/:placeId/reviews/me', requireAuth, (req, res) => {
  const placeId = parseInt(req.params.placeId, 10);
  const row = db.prepare('SELECT * FROM reviews WHERE place_id = ? AND user_id = ?').get(placeId, req.user.id);
  res.json({ review: row ? reviewToJson(row, req.user.id) : null });
});

// ---- POST /api/places/:placeId/reviews ----
router.post('/places/:placeId/reviews', requireAuth, (req, res) => {
  const placeId = parseInt(req.params.placeId, 10);
  if (Number.isNaN(placeId)) return res.status(400).json({ error: 'Invalid place id' });

  const { rating, text } = req.body || {};
  const ratingNum = parseInt(rating, 10);
  if (!ratingNum || ratingNum < 1 || ratingNum > 5) return res.status(400).json({ error: 'Please select a rating between 1 and 5' });

  const cleanText = sanitize(text, 500);
  if (cleanText.length < 10) return res.status(400).json({ error: 'Review must be at least 10 characters' });

  const existing = db.prepare('SELECT id FROM reviews WHERE place_id = ? AND user_id = ?').get(placeId, req.user.id);
  if (existing) return res.status(409).json({ error: 'You already reviewed this place' });

  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  const id = genId();
  db.prepare('INSERT INTO reviews (id, place_id, user_id, user_name, rating, text) VALUES (?,?,?,?,?,?)')
    .run(id, placeId, req.user.id, user.name, ratingNum, cleanText);

  const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  res.status(201).json({ review: reviewToJson(row, req.user.id) });
});

// ---- POST /api/reviews/:reviewId/helpful ----
router.post('/reviews/:reviewId/helpful', requireAuth, (req, res) => {
  const { reviewId } = req.params;
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
  if (!review) return res.status(404).json({ error: 'Review not found' });

  const existing = db.prepare('SELECT 1 FROM review_helpful_votes WHERE review_id = ? AND user_id = ?').get(reviewId, req.user.id);

  const tx = db.transaction(() => {
    if (existing) {
      db.prepare('DELETE FROM review_helpful_votes WHERE review_id = ? AND user_id = ?').run(reviewId, req.user.id);
      db.prepare('UPDATE reviews SET helpful = MAX(0, helpful - 1) WHERE id = ?').run(reviewId);
    } else {
      db.prepare('INSERT INTO review_helpful_votes (review_id, user_id) VALUES (?,?)').run(reviewId, req.user.id);
      db.prepare('UPDATE reviews SET helpful = helpful + 1 WHERE id = ?').run(reviewId);
    }
  });
  tx();

  const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
  res.json({ helpful: updated.helpful, active: !existing });
});

// ---- GET /api/users/me/reviews ----
router.get('/users/me/reviews', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM reviews WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ reviews: rows.map(r => reviewToJson(r, req.user.id)) });
});

module.exports = router;
