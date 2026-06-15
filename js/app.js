// ===== KESF APP CONTROLLER =====

const APP = (() => {

  // ===== INIT =====
  function init() {
    // Set up routes
    ROUTER.register('/', () => PAGES.renderHome());
    ROUTER.register('/explore', (params) => PAGES.renderExplore(params));
    ROUTER.register('/cities', () => PAGES.renderCities());
    ROUTER.register('/city/:id', (params) => PAGES.renderCity(params));
    ROUTER.register('/place/:id', (params) => PAGES.renderPlace(params));
    ROUTER.register('/profile', (params) => PAGES.renderProfile(params, params.tab));
    ROUTER.register('/saved', () => PAGES.renderSaved());
    ROUTER.register('/dashboard', () => PAGES.renderDashboard());
    ROUTER.register('/business/register', () => PAGES.renderBusinessRegister());
    ROUTER.register('/business/login', () => PAGES.renderBusinessLogin());
    ROUTER.register('/about', () => PAGES.renderAbout());
    ROUTER.register('/contact', () => PAGES.renderContact());
    ROUTER.register('/privacy', () => PAGES.renderPrivacy());
    ROUTER.register('/terms', () => PAGES.renderTerms());

    ROUTER.init();
    ROUTER.navigate(location.pathname + location.search, false);

    // Auth event listeners
    window.addEventListener('kesf:logout', () => {
      ROUTER.navigate('/');
    });

    // Close dropdowns / mobile menu on outside click
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('user-dropdown');
      if (menu && !e.target.closest('.nav-user-menu')) {
        menu.classList.remove('open');
      }
      const mobileMenu = document.getElementById('mobile-menu');
      if (mobileMenu && mobileMenu.classList.contains('open') &&
          !e.target.closest('.mobile-menu') && !e.target.closest('.nav-mobile-menu')) {
        mobileMenu.classList.remove('open');
      }
    });

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') COMPONENTS.closeModal();
    });
  }

  // ===== SEARCH =====
  function doSearch(query) {
    if (!query || !query.trim()) return;
    const q = query.trim();

    // Try to detect city
    const cityMatch = CITIES.find(c =>
      q.toLowerCase().includes(c.name.toLowerCase()) ||
      q.toLowerCase().includes(c.nameAz.toLowerCase())
    );

    // Try to detect category
    const catMatch = CATEGORIES.find(c =>
      q.toLowerCase().includes(c.label.toLowerCase()) ||
      q.toLowerCase().includes(c.id.toLowerCase())
    );

    let path = `/explore?q=${encodeURIComponent(q)}`;
    if (cityMatch) path += `&city=${cityMatch.id}`;
    if (catMatch) path += `&category=${catMatch.id}`;

    ROUTER.navigate(path);
  }

  // ===== FILTERS & PAGINATION =====
  function applyFilter(key, value) {
    const route = ROUTER.getCurrentRoute();
    const params = { ...(route ? route.params : {}) };
    if (value) {
      params[key] = value;
    } else {
      delete params[key];
    }
    // Changing filters resets pagination
    delete params.page;
    navigateExplore(params);
  }

  function goToPage(page) {
    const route = ROUTER.getCurrentRoute();
    const params = { ...(route ? route.params : {}) };
    params.page = page;
    navigateExplore(params);
  }

  function navigateExplore(params) {
    const query = Object.entries(params)
      .filter(([, v]) => v !== '' && v !== null && v !== undefined)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    ROUTER.navigate(`/explore${query ? '?' + query : ''}`);
  }

  function clearFilters() {
    ROUTER.navigate('/explore');
  }

  function toggleFilters() {
    const sidebar = document.getElementById('filters-sidebar');
    if (sidebar) sidebar.classList.toggle('open');
  }

  // ===== BOOKMARKS =====
  function toggleBookmark(placeId, btn) {
    const result = AUTH.toggleBookmark(placeId);
    if (result.error) {
      COMPONENTS.toast('Please log in to save places', 'info');
      showLogin();
      return;
    }
    if (btn) {
      const isLarge = btn.classList.contains('bookmark-btn-large');
      btn.textContent = result.bookmarked ? (isLarge ? '♥ Saved' : '♥') : (isLarge ? '♡ Save' : '♡');
      btn.classList.toggle('active', result.bookmarked);
      // Update the other bookmark button instance on this page (card vs detail)
      const cardBtn = document.querySelector(`.place-card[data-id="${placeId}"] .bookmark-btn`);
      if (cardBtn && cardBtn !== btn) {
        cardBtn.textContent = result.bookmarked ? '♥' : '♡';
        cardBtn.classList.toggle('active', result.bookmarked);
      }
      const detailBtn = document.getElementById('detail-bookmark');
      if (detailBtn && detailBtn !== btn) {
        detailBtn.textContent = result.bookmarked ? '♥ Saved' : '♡ Save';
        detailBtn.classList.toggle('active', result.bookmarked);
      }
    }
    COMPONENTS.toast(result.bookmarked ? 'Place saved! ♥' : 'Removed from saved', result.bookmarked ? 'success' : 'info');
  }

  // ===== REVIEW MODAL =====
  function showReviewModal(placeId) {
    if (!AUTH.getSession()) { showLogin(); return; }
    let selectedRating = 0;
    window._onStarSelect = (val) => { selectedRating = val; };

    COMPONENTS.modal(
      'Write a Review',
      `<div class="review-form">
        <label>Your Rating</label>
        <div class="star-selector">${COMPONENTS.starRating(0, true)}</div>
        <label>Your Review</label>
        <textarea id="review-text" placeholder="Share your experience — what did you like, what should others know?" class="form-input review-textarea" maxlength="500"></textarea>
        <span class="char-count" id="char-count">0 / 500</span>
        <div id="review-error" class="form-error hidden"></div>
      </div>`,
      `<button onclick="APP.submitReview(${placeId})" class="btn-primary">SUBMIT REVIEW</button>
       <button onclick="COMPONENTS.closeModal()" class="btn-outline">Cancel</button>`
    );

    const ta = document.getElementById('review-text');
    if (ta) ta.addEventListener('input', () => {
      document.getElementById('char-count').textContent = `${ta.value.length} / 500`;
    });
    window._currentRating = () => selectedRating;
  }

  function submitReview(placeId) {
    const rating = window._currentRating ? window._currentRating() : 0;
    const text = document.getElementById('review-text').value;
    const user = AUTH.getCurrentUser();
    const errEl = document.getElementById('review-error');

    if (!rating) {
      errEl.textContent = 'Please select a rating'; errEl.classList.remove('hidden'); return;
    }
    if (!text || text.trim().length < 10) {
      errEl.textContent = 'Review must be at least 10 characters'; errEl.classList.remove('hidden'); return;
    }

    const result = AUTH.addReview(placeId, rating, text, user.name);
    if (result.error) {
      errEl.textContent = result.error; errEl.classList.remove('hidden'); return;
    }

    COMPONENTS.closeModal();
    COMPONENTS.toast('Review submitted! Thank you.', 'success');
    PAGES.renderPlace({ id: placeId });
  }

  function loadMoreReviews(placeId) {
    const current = (window._reviewPageState && window._reviewPageState[placeId]) || 1;
    const route = ROUTER.getCurrentRoute();
    const params = { ...(route ? route.params : {}), rpage: current + 1 };
    PAGES.renderPlace(params);
  }

  function toggleHelpful(reviewId, btn) {
    const result = AUTH.toggleHelpful(reviewId);
    if (result.error) {
      COMPONENTS.toast('Please log in to vote', 'info');
      showLogin();
      return;
    }
    btn.classList.toggle('active', result.active);
    btn.textContent = result.helpful ? `👍 Helpful (${result.helpful})` : '👍 Helpful';
  }

  // ===== PHOTO LIGHTBOX =====
  function openPhotoLightbox(placeId, index) {
    const allPlaces = Object.values(PLACES_DATA).flat();
    const place = allPlaces.find(p => p.id == placeId);
    if (!place || !place.photos || !place.photos.length) return;
    let current = index || 0;

    const render = () => `
      <div style="position:relative">
        <img src="${place.photos[current]}" class="modal-photo-img" alt="${place.name}">
        ${place.photos.length > 1 ? `
          <button onclick="APP._lightboxNav(${placeId},-1)" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.5);color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer">‹</button>
          <button onclick="APP._lightboxNav(${placeId},1)" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:rgba(0,0,0,0.5);color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer">›</button>
          <div style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.5);color:#fff;padding:4px 10px;border-radius:4px;font-family:var(--font-mono);font-size:11px">${current+1} / ${place.photos.length}</div>
        ` : ''}
      </div>`;

    window._lightboxState = { placeId, current: () => current, set: (v) => { current = v; } };
    COMPONENTS.modal(place.name, render(), '', true);
  }

  function _lightboxNav(placeId, dir) {
    const allPlaces = Object.values(PLACES_DATA).flat();
    const place = allPlaces.find(p => p.id == placeId);
    if (!place || !window._lightboxState) return;
    let current = window._lightboxState.current();
    current = (current + dir + place.photos.length) % place.photos.length;
    window._lightboxState.set(current);
    openPhotoLightbox(placeId, current);
  }

  // ===== AUTH MODALS =====
  function showLogin() {
    COMPONENTS.modal(
      '',
      `<div class="auth-modal">
        <div class="auth-logo-sm"><span class="logo-mark">◈</span> KESF</div>
        <h2 class="auth-modal-title">Welcome back</h2>
        <p class="auth-modal-sub">Log in to save places and write reviews.</p>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="login-email" placeholder="you@example.com" class="form-input" onkeydown="if(event.key==='Enter')APP.doLogin()">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="login-password" placeholder="Your password" class="form-input" onkeydown="if(event.key==='Enter')APP.doLogin()">
        </div>
        <div id="login-error" class="form-error hidden"></div>
        <button onclick="APP.doLogin()" class="btn-primary btn-block">LOG IN →</button>
        <p class="auth-switch">Don't have an account? <button onclick="COMPONENTS.closeModal();APP.showRegister()" class="link-btn">Sign up free</button></p>
        <div class="auth-divider"><span>OR</span></div>
        <p class="auth-switch">Own a business? <button onclick="COMPONENTS.closeModal();ROUTER.navigate('/business/login')" class="link-btn">Business login →</button></p>
      </div>`
    );
    setTimeout(() => document.getElementById('login-email')?.focus(), 100);
  }

  function doLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');

    const result = AUTH.loginUser(email, password);
    if (result.error) {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      return;
    }

    COMPONENTS.closeModal();
    COMPONENTS.toast(`Welcome back, ${result.user.name}!`, 'success');

    // If a business account logged in via the personal modal, send to dashboard
    if (result.user.userType === 'business') {
      ROUTER.navigate('/dashboard');
      return;
    }

    const route = ROUTER.getCurrentRoute();
    if (route) {
      refreshCurrentPage();
    } else {
      ROUTER.navigate('/');
    }
  }

  function refreshCurrentPage() {
    const route = ROUTER.getCurrentRoute();
    if (!route) { ROUTER.navigate('/'); return; }
    // Re-run the handler for the current path to refresh nav/login state
    ROUTER.navigate(location.pathname + location.search, false);
  }

  function showRegister() {
    COMPONENTS.modal(
      '',
      `<div class="auth-modal">
        <div class="auth-logo-sm"><span class="logo-mark">◈</span> KESF</div>
        <h2 class="auth-modal-title">Join Kesf</h2>
        <p class="auth-modal-sub">Discover and review the best places in Azerbaijan.</p>
        <div class="form-group">
          <label>Your Name</label>
          <input type="text" id="reg-name" placeholder="Your full name" class="form-input">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="reg-email" placeholder="you@example.com" class="form-input">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="reg-password" placeholder="Min. 8 characters with letters & numbers" class="form-input" oninput="APP.updatePasswordStrength(this.value,'reg-strength')" onkeydown="if(event.key==='Enter')APP.doRegister()">
          <div class="password-strength" id="reg-strength"><span></span><span></span><span></span><span></span><span></span></div>
        </div>
        <div id="reg-error" class="form-error hidden"></div>
        <button onclick="APP.doRegister()" class="btn-primary btn-block">CREATE ACCOUNT →</button>
        <p class="auth-switch">Already have an account? <button onclick="COMPONENTS.closeModal();APP.showLogin()" class="link-btn">Log in</button></p>
        <div class="auth-divider"><span>OR</span></div>
        <p class="auth-switch">Own a business? <button onclick="COMPONENTS.closeModal();ROUTER.navigate('/business/register')" class="link-btn">Register as a business →</button></p>
      </div>`
    );
    setTimeout(() => document.getElementById('reg-name')?.focus(), 100);
  }

  function doRegister() {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const errEl = document.getElementById('reg-error');

    const result = AUTH.registerUser({ name, email, password, userType: 'user' });
    if (result.error) {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      return;
    }

    COMPONENTS.closeModal();
    COMPONENTS.toast(`Welcome to Kesf, ${result.user.name}! 🎉`, 'success');
    refreshCurrentPage();
  }

  function registerBusiness() {
    const name = document.getElementById('biz-name').value;
    const email = document.getElementById('biz-email').value;
    const password = document.getElementById('biz-password').value;
    const phone = document.getElementById('biz-phone').value;
    const businessName = document.getElementById('biz-bname').value;
    const businessCategory = document.getElementById('biz-bcat').value;
    const businessCity = document.getElementById('biz-bcity').value;
    const businessAddress = document.getElementById('biz-baddr').value;
    const businessPhone = document.getElementById('biz-bphone').value;
    const businessDescription = document.getElementById('biz-bdesc').value;
    const terms = document.getElementById('biz-terms').checked;
    const errEl = document.getElementById('biz-error');

    if (!terms) {
      errEl.textContent = 'Please agree to the Terms of Service and Privacy Policy';
      errEl.classList.remove('hidden');
      return;
    }

    const result = AUTH.registerUser({
      name, email, password, phone, userType: 'business',
      businessName, businessCategory, businessCity, businessAddress, businessPhone, businessDescription
    });
    if (result.error) {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      return;
    }

    COMPONENTS.toast('Business account created! 🎉', 'success');
    ROUTER.navigate('/dashboard');
  }

  function doBusinessLogin() {
    const email = document.getElementById('bizlogin-email').value;
    const password = document.getElementById('bizlogin-password').value;
    const errEl = document.getElementById('bizlogin-error');

    const result = AUTH.loginUser(email, password);
    if (result.error) {
      errEl.textContent = result.error;
      errEl.classList.remove('hidden');
      return;
    }
    if (result.user.userType !== 'business') {
      errEl.textContent = 'This account is not registered as a business. Use the personal login instead.';
      errEl.classList.remove('hidden');
      return;
    }

    COMPONENTS.toast(`Welcome back, ${result.user.businessName}!`, 'success');
    ROUTER.navigate('/dashboard');
  }

  function updatePasswordStrength(password, containerId) {
    const score = AUTH.passwordStrength(password);
    const container = document.getElementById(containerId);
    if (!container) return;
    const spans = container.querySelectorAll('span');
    spans.forEach((s, i) => {
      s.className = '';
      if (i < score) {
        s.className = score <= 2 ? 'weak' : score <= 3 ? 'medium' : 'strong';
      }
    });
  }

  // ===== USER MENU =====
  function toggleUserMenu() {
    const dropdown = document.getElementById('user-dropdown');
    if (dropdown) dropdown.classList.toggle('open');
  }

  function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('open');
  }

  function closeMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.remove('open');
  }

  // ===== PROFILE ACTIONS =====
  function switchProfileTab(tab, btn) {
    document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.add('hidden'));
    if (btn) btn.classList.add('active');
    document.getElementById(`profile-tab-${tab}`)?.classList.remove('hidden');
  }

  function updateProfile() {
    const user = AUTH.getCurrentUser();
    if (!user) return;
    const name = document.getElementById('settings-name').value;
    const phone = document.getElementById('settings-phone').value;
    const msgEl = document.getElementById('profile-update-msg');

    if (!name || name.trim().length < 2) {
      msgEl.innerHTML = '<div class="form-error">Name must be at least 2 characters</div>';
      return;
    }
    if (phone && !AUTH.validatePhone(phone)) {
      msgEl.innerHTML = '<div class="form-error">Please enter a valid phone number</div>';
      return;
    }

    const result = AUTH.updateUser(user.id, { name, phone });
    if (result.error) {
      msgEl.innerHTML = `<div class="form-error">${result.error}</div>`;
      return;
    }
    msgEl.innerHTML = '<div class="form-success">Profile updated!</div>';
    COMPONENTS.toast('Profile updated!', 'success');
    setTimeout(() => refreshCurrentPage(), 600);
  }

  function changePassword() {
    const user = AUTH.getCurrentUser();
    if (!user) return;
    const current = document.getElementById('settings-current-password').value;
    const next = document.getElementById('settings-new-password').value;
    const msgEl = document.getElementById('password-update-msg');

    const result = AUTH.changePassword(user.id, current, next);
    if (result.error) {
      msgEl.innerHTML = `<div class="form-error">${result.error}</div>`;
      return;
    }
    msgEl.innerHTML = '<div class="form-success">Password updated!</div>';
    document.getElementById('settings-current-password').value = '';
    document.getElementById('settings-new-password').value = '';
    COMPONENTS.toast('Password updated!', 'success');
  }

  function saveBusiness() {
    const user = AUTH.getCurrentUser();
    if (!user || user.userType !== 'business') return;
    const business = AUTH.getBusinessByOwner(user.id);
    const msgEl = document.getElementById('dash-save-msg');

    const updates = {
      name: document.getElementById('dash-bname').value,
      category: document.getElementById('dash-bcat').value,
      city: document.getElementById('dash-bcity').value,
      address: document.getElementById('dash-baddr').value,
      phone: document.getElementById('dash-bphone').value,
      website: document.getElementById('dash-bwebsite').value,
      description: document.getElementById('dash-bdesc').value,
    };

    if (!updates.name || updates.name.trim().length < 2) {
      msgEl.innerHTML = '<div class="form-error">Business name is required</div>';
      return;
    }

    let result;
    if (business) {
      result = AUTH.updateBusiness(business.id, updates);
    } else {
      result = { success: true };
    }

    // Keep the user's businessName/category/city fields in sync for dashboard header
    AUTH.updateUser(user.id, {});
    const users = JSON.parse(localStorage.getItem('kesf_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx > -1) {
      users[idx].businessName = updates.name;
      users[idx].businessCategory = updates.category;
      users[idx].businessCity = updates.city;
      localStorage.setItem('kesf_users', JSON.stringify(users));
    }

    if (result.error) {
      msgEl.innerHTML = `<div class="form-error">${result.error}</div>`;
      return;
    }
    msgEl.innerHTML = '<div class="form-success">Business info saved!</div>';
    COMPONENTS.toast('Business info saved!', 'success');
    setTimeout(() => PAGES.renderDashboard(), 600);
  }

  // ===== CONTACT FORM =====
  function submitContact() {
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;
    const msgEl = document.getElementById('contact-msg');

    if (!name || name.trim().length < 2) {
      msgEl.innerHTML = '<div class="form-error">Please enter your name</div>';
      return;
    }
    if (!AUTH.validateEmail(email)) {
      msgEl.innerHTML = '<div class="form-error">Please enter a valid email address</div>';
      return;
    }
    if (!message || message.trim().length < 10) {
      msgEl.innerHTML = '<div class="form-error">Message must be at least 10 characters</div>';
      return;
    }

    // Persist locally (no backend in this static build — see /api/README.md)
    try {
      const messages = JSON.parse(localStorage.getItem('kesf_contact_messages') || '[]');
      messages.push({
        id: Date.now().toString(36),
        name: AUTH.sanitize(name),
        email: email.toLowerCase(),
        subject: document.getElementById('contact-subject').value,
        message: AUTH.sanitizeLong(message, 2000),
        date: Date.now(),
      });
      localStorage.setItem('kesf_contact_messages', JSON.stringify(messages));
    } catch(e) {}

    msgEl.innerHTML = '<div class="form-success">Message sent! We\'ll get back to you soon.</div>';
    document.getElementById('contact-name').value = '';
    document.getElementById('contact-email').value = '';
    document.getElementById('contact-message').value = '';
    COMPONENTS.toast('Message sent — thank you!', 'success');
  }

  // ===== UTILITIES =====
  function openMaps(lat, lng, name) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${encodeURIComponent(name)}`, '_blank');
  }

  function copyLink() {
    const url = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        COMPONENTS.toast('Link copied!', 'success');
      }).catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); COMPONENTS.toast('Link copied!', 'success'); }
    catch(e) { COMPONENTS.toast('Could not copy link', 'error'); }
    document.body.removeChild(ta);
  }

  function shareWhatsApp(name) {
    window.open(`https://wa.me/?text=${encodeURIComponent(`Check out ${name} on Kesf: ${location.href}`)}`, '_blank');
  }

  return {
    init, doSearch, applyFilter, goToPage, clearFilters, toggleFilters,
    toggleBookmark, showReviewModal, submitReview, loadMoreReviews, toggleHelpful,
    openPhotoLightbox, _lightboxNav,
    showLogin, doLogin, showRegister, doRegister, registerBusiness, doBusinessLogin, updatePasswordStrength,
    toggleUserMenu, toggleMobileMenu, closeMobileMenu,
    switchProfileTab, updateProfile, changePassword, saveBusiness,
    submitContact,
    openMaps, copyLink, shareWhatsApp,
  };
})();
