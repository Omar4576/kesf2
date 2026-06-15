// ===== KESF API SERVER =====
// Optional Node/Express backend. The static frontend in /css, /js, and
// index.html works standalone using localStorage. This server provides a
// real persistence layer (SQLite) + JWT auth for production deployments.
//
// Run: npm install && npm start  (see .env.example for configuration)

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const reviewRoutes = require('./routes/reviews');
const bookmarkRoutes = require('./routes/bookmarks');
const businessRoutes = require('./routes/business');
const contactRoutes = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 4000;

// ---- Security middleware ----
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : true,
  credentials: true,
}));

// ---- Health check ----
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'kesf-api', time: Date.now() }));

// ---- Routes ----
app.use('/api/auth', authRoutes);
app.use('/api', reviewRoutes); // /api/places/:id/reviews, /api/reviews/:id/helpful, /api/users/me/reviews
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/contact', contactRoutes);

// ---- 404 ----
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---- Error handler ----
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Kesf API listening on http://localhost:${PORT}`);
});
