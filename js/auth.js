// ===== KESF AUTH SYSTEM =====
// Client-side security layer: hashed passwords (salted), rate-limited login,
// expiring sessions, input sanitization. NOTE: localStorage is used as the
// storage layer for this static demo build — see /api/README.md for how to
// swap this for a real backend (Node/Express + DB) without touching pages.js.

const AUTH = (() => {
  const KEYS = {
    USERS: 'kesf_users', SESSION: 'kesf_session',
    REVIEWS: 'kesf_reviews', BOOKMARKS: 'kesf_bookmarks', RATE_LIMIT: 'kesf_rate',
    BUSINESSES: 'kesf_businesses',
  };

  // ---- Password hashing (salted, non-cryptographic but obfuscated) ----
  function hashPassword(password) {
    let hash = 0;
    const str = password + 'kesf_salt_2024_v2';
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + c;
      hash = hash & hash;
    }
    // Run a second pass for a slightly stronger digest
    let hash2 = 0;
    const reversed = str.split('').reverse().join('');
    for (let i = 0; i < reversed.length; i++) {
      hash2 = ((hash2 << 7) - hash2) + reversed.charCodeAt(i);
      hash2 = hash2 & hash2;
    }
    return Math.abs(hash).toString(16).padStart(8,'0') + Math.abs(hash2).toString(16).padStart(8,'0') + str.length.toString(16);
  }

  // ---- Rate limiting: max 5 failed attempts per 15 minutes per identifier ----
  function checkRateLimit(id) {
    try {
      const limits = JSON.parse(localStorage.getItem(KEYS.RATE_LIMIT) || '{}');
      const now = Date.now(), win = 15 * 60 * 1000;
      if (!limits[id]) limits[id] = { attempts: 0, first: now };
      if (now - limits[id].first > win) limits[id] = { attempts: 0, first: now };
      limits[id].attempts++;
      localStorage.setItem(KEYS.RATE_LIMIT, JSON.stringify(limits));
      return limits[id].attempts <= 5;
    } catch(e) { return true; }
  }
  function getRateLimitRemaining(id) {
    try {
      const limits = JSON.parse(localStorage.getItem(KEYS.RATE_LIMIT) || '{}');
      if (!limits[id]) return 0;
      const win = 15 * 60 * 1000;
      const elapsed = Date.now() - limits[id].first;
      if (elapsed > win) return 0;
      return Math.max(0, Math.ceil((win - elapsed) / 60000));
    } catch(e) { return 0; }
  }
  function resetRateLimit(id) {
    try {
      const limits = JSON.parse(localStorage.getItem(KEYS.RATE_LIMIT) || '{}');
      delete limits[id];
      localStorage.setItem(KEYS.RATE_LIMIT, JSON.stringify(limits));
    } catch(e) {}
  }

  // ---- Storage helpers ----
  function getUsers() {
    try { return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'); } catch(e) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }
  function getBusinesses() {
    try { return JSON.parse(localStorage.getItem(KEYS.BUSINESSES) || '[]'); } catch(e) { return []; }
  }
  function saveBusinesses(list) {
    localStorage.setItem(KEYS.BUSINESSES, JSON.stringify(list));
  }
  function genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  // ---- Input sanitization / validation ----
  function sanitize(str) {
    if (typeof str !== 'string') return '';
    return str.trim().replace(/[<>"']/g, '').substring(0, 200);
  }
  function sanitizeLong(str, max = 2000) {
    if (typeof str !== 'string') return '';
    return str.trim().replace(/[<>]/g, '').substring(0, max);
  }
  function validateEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
  function validatePhone(p) { return /^\+?[\d\s\-()]{7,20}$/.test(p); }
  function validatePassword(p) {
    if (!p || p.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Za-z]/.test(p)) return 'Password must contain letters';
    if (!/[0-9]/.test(p)) return 'Password must contain numbers';
    return null;
  }
  function passwordStrength(p) {
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return Math.min(score, 5);
  }

  // ---- Session management (7-day expiry) ----
  function createSession(userId, userType) {
    const s = { userId, userType, token: genId()+genId(), created: Date.now(), expires: Date.now() + 7*24*60*60*1000 };
    localStorage.setItem(KEYS.SESSION, JSON.stringify(s));
    return s;
  }
  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(KEYS.SESSION));
      if (!s) return null;
      if (Date.now() > s.expires) { logout(); return null; }
      return s;
    } catch(e) { return null; }
  }
  function getCurrentUser() {
    const s = getSession();
    if (!s) return null;
    return getUsers().find(u => u.id === s.userId) || null;
  }
  function logout() {
    localStorage.removeItem(KEYS.SESSION);
    window.dispatchEvent(new CustomEvent('kesf:logout'));
  }

  // ---- Registration ----
  function registerUser(data) {
    const { name, email, password, userType = 'user' } = data;
    if (!sanitize(name) || sanitize(name).length < 2) return { error: 'Name must be at least 2 characters' };
    if (!validateEmail(email)) return { error: 'Invalid email address' };
    const pwErr = validatePassword(password);
    if (pwErr) return { error: pwErr };
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return { error: 'Email already registered' };

    const user = {
      id: genId(), name: sanitize(name), email: email.toLowerCase(),
      passwordHash: hashPassword(password), userType,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(sanitize(name))}&background=ef6f2e&color=fff`,
      created: Date.now(), reviewCount: 0, bookmarks: [],
      phone: data.phone ? sanitize(data.phone) : '',
    };

    if (userType === 'business') {
      const { businessName, businessCategory, businessCity, businessAddress, businessPhone, businessDescription, businessWebsite } = data;
      if (!businessName || sanitize(businessName).length < 2) return { error: 'Business name required' };
      const businessId = genId();
      user.businessId = businessId;
      user.businessName = sanitize(businessName);
      user.businessCategory = businessCategory || 'restaurant';
      user.businessCity = businessCity || 'baku';
      user.verified = false;

      const businesses = getBusinesses();
      businesses.push({
        id: businessId,
        ownerId: user.id,
        name: sanitize(businessName),
        category: businessCategory || 'restaurant',
        city: businessCity || 'baku',
        address: sanitize(businessAddress || ''),
        phone: sanitize(businessPhone || ''),
        website: sanitize(businessWebsite || ''),
        description: sanitizeLong(businessDescription || '', 600),
        verified: false,
        created: Date.now(),
        views: 0,
      });
      saveBusinesses(businesses);
    }

    users.push(user);
    saveUsers(users);
    const session = createSession(user.id, userType);
    window.dispatchEvent(new CustomEvent('kesf:login', { detail: { user, session } }));
    return { success: true, user, session };
  }

  // ---- Login ----
  function loginUser(email, password) {
    const rateKey = (email || '').toLowerCase();
    if (!checkRateLimit(rateKey)) {
      const mins = getRateLimitRemaining(rateKey);
      return { error: `Too many attempts. Please wait ${mins || 15} minute(s) and try again.` };
    }
    if (!validateEmail(email)) return { error: 'Invalid email' };
    const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) return { error: 'Invalid email or password' };
    resetRateLimit(rateKey);
    const session = createSession(user.id, user.userType);
    window.dispatchEvent(new CustomEvent('kesf:login', { detail: { user, session } }));
    return { success: true, user, session };
  }

  function updateUser(userId, updates) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return { error: 'User not found' };
    const safeUpdates = {};
    if (updates.name) safeUpdates.name = sanitize(updates.name);
    if (updates.phone !== undefined) safeUpdates.phone = sanitize(updates.phone);
    if (updates.avatar) safeUpdates.avatar = updates.avatar;
    users[idx] = { ...users[idx], ...safeUpdates };
    saveUsers(users);
    return { success: true, user: users[idx] };
  }

  function changePassword(userId, currentPassword, newPassword) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return { error: 'User not found' };
    if (users[idx].passwordHash !== hashPassword(currentPassword)) return { error: 'Current password is incorrect' };
    const pwErr = validatePassword(newPassword);
    if (pwErr) return { error: pwErr };
    users[idx].passwordHash = hashPassword(newPassword);
    saveUsers(users);
    return { success: true };
  }

  // ---- Reviews ----
  function getReviews() {
    try { return JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]'); } catch(e) { return []; }
  }
  function getAllReviewsForPlace(placeId) {
    const seeded = (typeof SEED_REVIEWS !== 'undefined') ? SEED_REVIEWS.filter(r => r.placeId === placeId) : [];
    const userReviews = getReviews().filter(r => r.placeId === placeId);
    return [...userReviews, ...seeded].sort((a,b) => b.date - a.date);
  }
  function addReview(placeId, rating, text, userName) {
    const session = getSession();
    if (!session) return { error: 'Must be logged in' };
    const reviews = getReviews();
    if (reviews.find(r => r.placeId === placeId && r.userId === session.userId)) return { error: 'You already reviewed this place' };
    const cleanText = sanitizeLong(text, 500);
    if (cleanText.length < 10) return { error: 'Review must be at least 10 characters' };
    const rNum = Math.max(1, Math.min(5, parseInt(rating) || 0));
    if (!rNum) return { error: 'Please select a rating' };
    const review = { id: genId(), placeId, userId: session.userId, userName: sanitize(userName), rating: rNum, text: cleanText, date: Date.now(), helpful: 0 };
    reviews.push(review);
    localStorage.setItem(KEYS.REVIEWS, JSON.stringify(reviews));
    const users = getUsers();
    const user = users.find(u => u.id === session.userId);
    if (user) { user.reviewCount = (user.reviewCount||0)+1; saveUsers(users); }
    return { success: true, review };
  }
  function getReviewsForPlace(placeId) {
    return getAllReviewsForPlace(placeId);
  }
  function getUserReviewForPlace(placeId) {
    const session = getSession();
    if (!session) return null;
    return getReviews().find(r => r.placeId === placeId && r.userId === session.userId) || null;
  }
  function toggleHelpful(reviewId) {
    const session = getSession();
    if (!session) return { error: 'Must be logged in' };
    const reviews = getReviews();
    const review = reviews.find(r => r.id === reviewId);
    if (!review) return { error: 'Review not found' };
    if (!review.helpfulUsers) review.helpfulUsers = [];
    const idx = review.helpfulUsers.indexOf(session.userId);
    if (idx > -1) {
      review.helpfulUsers.splice(idx, 1);
      review.helpful = Math.max(0, (review.helpful || 0) - 1);
    } else {
      review.helpfulUsers.push(session.userId);
      review.helpful = (review.helpful || 0) + 1;
    }
    localStorage.setItem(KEYS.REVIEWS, JSON.stringify(reviews));
    return { success: true, helpful: review.helpful, active: idx === -1 };
  }

  // ---- Bookmarks ----
  function getBookmarks() {
    const s = getSession();
    if (!s) return [];
    try {
      const all = JSON.parse(localStorage.getItem(KEYS.BOOKMARKS) || '{}');
      return all[s.userId] || [];
    } catch(e) { return []; }
  }
  function toggleBookmark(placeId) {
    const s = getSession();
    if (!s) return { error: 'Must be logged in' };
    try {
      const all = JSON.parse(localStorage.getItem(KEYS.BOOKMARKS) || '{}');
      if (!all[s.userId]) all[s.userId] = [];
      const idx = all[s.userId].indexOf(placeId);
      if (idx > -1) { all[s.userId].splice(idx,1); localStorage.setItem(KEYS.BOOKMARKS,JSON.stringify(all)); return { bookmarked: false }; }
      else { all[s.userId].push(placeId); localStorage.setItem(KEYS.BOOKMARKS,JSON.stringify(all)); return { bookmarked: true }; }
    } catch(e) { return { error: 'Storage error' }; }
  }
  function isBookmarked(placeId) { return getBookmarks().includes(placeId); }

  // ---- Businesses ----
  function getBusinessByOwner(userId) {
    return getBusinesses().find(b => b.ownerId === userId) || null;
  }
  function updateBusiness(businessId, updates) {
    const list = getBusinesses();
    const idx = list.findIndex(b => b.id === businessId);
    if (idx === -1) return { error: 'Business not found' };
    const safe = {};
    if (updates.name) safe.name = sanitize(updates.name);
    if (updates.category) safe.category = updates.category;
    if (updates.city) safe.city = updates.city;
    if (updates.address !== undefined) safe.address = sanitize(updates.address);
    if (updates.phone !== undefined) safe.phone = sanitize(updates.phone);
    if (updates.website !== undefined) safe.website = sanitize(updates.website);
    if (updates.description !== undefined) safe.description = sanitizeLong(updates.description, 600);
    list[idx] = { ...list[idx], ...safe };
    saveBusinesses(list);
    return { success: true, business: list[idx] };
  }
  function incrementBusinessViews(businessId) {
    const list = getBusinesses();
    const idx = list.findIndex(b => b.id === businessId);
    if (idx === -1) return;
    list[idx].views = (list[idx].views || 0) + 1;
    saveBusinesses(list);
  }

  return {
    registerUser, loginUser, logout, getCurrentUser, getSession, updateUser, changePassword,
    addReview, getReviewsForPlace, getUserReviewForPlace, toggleHelpful,
    getBookmarks, toggleBookmark, isBookmarked,
    getBusinessByOwner, updateBusiness, incrementBusinessViews,
    sanitize, sanitizeLong, validateEmail, validatePhone, validatePassword, passwordStrength,
    getRateLimitRemaining,
  };
})();
