// ===== KESF API — Seed script =====
// Populates the SQLite database with demo accounts and sample reviews so the
// API has data to return out of the box. Run with: npm run seed
//
// NOTE: Place data itself (restaurants, hotels, etc.) lives in the static
// frontend's /js/data.js as PLACES_DATA. The API only stores user-generated
// content (accounts, reviews, bookmarks, business profiles) keyed by the
// numeric place IDs from that file — it does not duplicate place listings.

require('dotenv').config();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('./db');

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

const demoUsers = [
  { name: 'Aysel Mammadova', email: 'aysel@example.com', password: 'Password123', userType: 'user' },
  { name: 'James Thompson', email: 'james@example.com', password: 'Password123', userType: 'user' },
];

const demoBusiness = {
  name: 'Demo Restaurant Owner',
  email: 'owner@example.com',
  password: 'Password123',
  userType: 'business',
  business: {
    name: 'Firuze Restaurant',
    category: 'restaurant',
    city: 'baku',
    address: 'Neftchilar Ave 153, Baku',
    phone: '+994 12 493 2227',
    website: 'https://firuze.az',
    description: 'One of Baku\'s most beloved traditional Azerbaijani restaurants, famous for authentic plov and dolma.',
    verified: 1,
  },
};

const demoReviews = [
  { placeId: 1, rating: 5, text: 'The plov here is exactly like my grandmother used to make. Service was warm and the private room made our family dinner feel special.' },
  { placeId: 1, rating: 4, text: 'Great atmosphere and the dolma was excellent. A bit noisy on weekend evenings but worth it.' },
  { placeId: 5, rating: 5, text: 'Best tea house in the Old City. We played backgammon for hours and nobody rushed us out.' },
];

function run() {
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, name, email, password_hash, user_type, avatar) VALUES (?,?,?,?,?,?)');
  const insertBusiness = db.prepare('INSERT OR IGNORE INTO businesses (id, owner_id, name, category, city, address, phone, website, description, verified, views) VALUES (?,?,?,?,?,?,?,?,?,?,0)');
  const insertReview = db.prepare('INSERT OR IGNORE INTO reviews (id, place_id, user_id, user_name, rating, text) VALUES (?,?,?,?,?,?)');

  const userIds = [];
  for (const u of demoUsers) {
    const id = genId();
    const hash = bcrypt.hashSync(u.password, 12);
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=ef6f2e&color=fff`;
    insertUser.run(id, u.name, u.email, hash, u.userType, avatar);
    userIds.push(id);
  }

  // Business account
  const bizId = genId();
  const bizHash = bcrypt.hashSync(demoBusiness.password, 12);
  const bizAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(demoBusiness.name)}&background=ef6f2e&color=fff`;
  insertUser.run(bizId, demoBusiness.name, demoBusiness.email, bizHash, 'business', bizAvatar);
  insertBusiness.run(genId(), bizId, demoBusiness.business.name, demoBusiness.business.category, demoBusiness.business.city,
    demoBusiness.business.address, demoBusiness.business.phone, demoBusiness.business.website, demoBusiness.business.description, demoBusiness.business.verified);

  // Reviews
  demoReviews.forEach((r, i) => {
    const userId = userIds[i % userIds.length];
    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(userId);
    insertReview.run(genId(), r.placeId, userId, user.name, r.rating, r.text);
  });

  console.log('Seed complete.');
  console.log('Demo accounts (password: Password123):');
  demoUsers.forEach(u => console.log(`  - ${u.email} (user)`));
  console.log(`  - ${demoBusiness.email} (business)`);
}

run();
