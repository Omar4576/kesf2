// ===== KESF API — Auth middleware =====
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, userType: user.user_type },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

// Attaches req.user if a valid token is present, but does not require it
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch (e) {
    // ignore invalid token for optional auth
  }
  next();
}

function requireBusiness(req, res, next) {
  if (!req.user || req.user.userType !== 'business') {
    return res.status(403).json({ error: 'Business account required' });
  }
  next();
}

module.exports = { signToken, requireAuth, optionalAuth, requireBusiness, JWT_SECRET };
