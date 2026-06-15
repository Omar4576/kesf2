// ===== KESF API — Validation helpers =====

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(password)) return 'Password must contain letters';
  if (!/[0-9]/.test(password)) return 'Password must contain numbers';
  return null;
}

function sanitize(str, max = 200) {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>]/g, '').substring(0, max);
}

const CATEGORY_IDS = ['restaurant','teahouse','sports','hotel','nightlife','kids','cinema','carwash','activity'];
const CITY_IDS = ['baku','ganja','sheki','quba'];

module.exports = { isValidEmail, validatePassword, sanitize, CATEGORY_IDS, CITY_IDS };
