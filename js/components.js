// ===== KESF COMPONENTS =====

const COMPONENTS = (() => {

  function starRating(rating, interactive = false) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    let html = '<span class="stars">';
    for (let i = 1; i <= 5; i++) {
      const filled = i <= full;
      const isHalf = !filled && i === full + 1 && half;
      if (interactive) {
        html += `<span class="star star-interactive ${filled?'filled':''}" data-val="${i}" onclick="COMPONENTS._starClick(this,${i})">★</span>`;
      } else {
        html += `<span class="star ${filled?'filled':isHalf?'half':''}">★</span>`;
      }
    }
    return html + '</span>';
  }

  function _starClick(el, val) {
    const container = el.parentElement;
    container.querySelectorAll('.star').forEach((s,i) => { s.classList.toggle('filled', i < val); });
    container.dataset.rating = val;
    if (window._onStarSelect) window._onStarSelect(val);
  }

  function getCategoryLabel(catId) {
    const cats = { restaurant:'Restaurant', teahouse:'Tea House', sports:'Sports', hotel:'Hotel', nightlife:'Nightlife', kids:'Kids & Family', cinema:'Cinema', carwash:'Car Wash', activity:'Activity' };
    return cats[catId] || catId;
  }

  function getCategoryIcon(catId) {
    const found = (typeof CATEGORIES !== 'undefined') ? CATEGORIES.find(c => c.id === catId) : null;
    return found ? found.icon : '📍';
  }

  function placeCard(place, compact = false) {
    const bookmarked = AUTH.isBookmarked(place.id);
    const img = place.photos && place.photos[0]
      ? `<img src="${place.photos[0]}" alt="${place.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'card-img-placeholder\\'>${place.image}</div>'">`
      : `<div class="card-img-placeholder">${place.image}</div>`;

    if (compact) {
      return `
        <div class="place-card compact" onclick="ROUTER.navigate('/place/${place.id}')" data-id="${place.id}">
          <div class="card-img-wrap">${img}</div>
          <div class="card-body">
            <div class="card-top"><span class="category-badge">${getCategoryLabel(place.category)}</span>${place.verified?'<span class="verified-dot" title="Verified">✓</span>':''}</div>
            <h3 class="card-name">${place.name}</h3>
            <div class="card-meta">${starRating(place.rating)}<span class="rating-num">${place.rating}</span><span class="review-count">(${place.reviews})</span><span class="price">${place.price}</span></div>
            <p class="card-city">${place.city}</p>
          </div>
        </div>`;
    }

    return `
      <div class="place-card" onclick="ROUTER.navigate('/place/${place.id}')" data-id="${place.id}">
        <div class="card-img-wrap">
          ${img}
          <button class="bookmark-btn ${bookmarked?'active':''}" onclick="event.stopPropagation();APP.toggleBookmark(${place.id},this)" title="Save">${bookmarked?'♥':'♡'}</button>
          ${place.popular?'<span class="popular-tag">Popular</span>':''}
        </div>
        <div class="card-body">
          <div class="card-top"><span class="category-badge">${getCategoryLabel(place.category)}</span>${place.verified?'<span class="verified-dot" title="Verified">✓</span>':''}</div>
          <h3 class="card-name">${place.name}</h3>
          <div class="card-meta">${starRating(place.rating)}<span class="rating-num">${place.rating}</span><span class="review-count">(${place.reviews} reviews)</span></div>
          <p class="card-desc">${place.description.substring(0,100)}...</p>
          <div class="card-footer"><span class="price-tag">${place.price}</span><span class="hours-tag">${typeof place.hours === 'object' ? (place.hours.mon || 'See hours') : place.hours}</span></div>
        </div>
      </div>`;
  }

  function toast(message, type = 'success', duration = 3000) {
    const ex = document.querySelector('.toast');
    if (ex) ex.remove();
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = message;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('toast-show'), 10);
    setTimeout(() => { t.classList.remove('toast-show'); setTimeout(() => t.remove(), 300); }, duration);
  }

  function modal(title, content, actions = '', wide = false) {
    closeModal();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-box ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true">
        ${title ? `<div class="modal-header"><h2 class="modal-title">${title}</h2><button class="modal-close" onclick="COMPONENTS.closeModal()" aria-label="Close">✕</button></div>` : `<div style="display:flex;justify-content:flex-end;padding:12px 16px 0"><button class="modal-close" onclick="COMPONENTS.closeModal()">✕</button></div>`}
        <div class="modal-body">${content}</div>
        ${actions ? `<div class="modal-actions">${actions}</div>` : ''}
      </div>`;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    setTimeout(() => overlay.classList.add('modal-open'), 10);
    return overlay;
  }

  function closeModal() {
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) {
      overlay.classList.remove('modal-open');
      setTimeout(() => { overlay.remove(); document.body.style.overflow = ''; }, 300);
    }
  }

  function loadingSpinner() {
    return `<div class="loading-wrap"><div class="spinner"></div><p>Loading...</p></div>`;
  }

  function emptyState(icon, title, subtitle, action = '') {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${subtitle}</p>${action}</div>`;
  }

  function reviewCard(review) {
    const date = new Date(review.date).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
    const session = AUTH.getSession();
    const isActive = session && review.helpfulUsers && review.helpfulUsers.includes(session.userId);
    const isSeed = String(review.id).startsWith('seed');
    return `
      <div class="review-card">
        <div class="review-header">
          <div class="reviewer-avatar">${review.userName.charAt(0).toUpperCase()}</div>
          <div class="reviewer-info"><strong>${review.userName}</strong><span class="review-date">${date}</span></div>
          <div class="review-rating">${starRating(review.rating)}</div>
        </div>
        <p class="review-text">${review.text}</p>
        ${!isSeed ? `
        <div class="review-helpful">
          <button class="helpful-btn ${isActive?'active':''}" onclick="APP.toggleHelpful('${review.id}', this)">👍 Helpful${review.helpful ? ` (${review.helpful})` : ''}</button>
        </div>` : (review.helpful ? `<div class="review-helpful"><span class="helpful-btn">👍 Helpful (${review.helpful})</span></div>` : '')}
      </div>`;
  }

  function reviewSummary(allPlaceReviews, baseRating, baseReviewCount) {
    const totalReviews = baseReviewCount + allPlaceReviews.length;
    let sum = baseRating * baseReviewCount;
    const counts = { 5:0, 4:0, 3:0, 2:0, 1:0 };
    allPlaceReviews.forEach(r => { sum += r.rating; counts[r.rating] = (counts[r.rating]||0) + 1; });
    const avg = totalReviews ? (sum / totalReviews) : 0;

    // Distribute the base (aggregate) review count across star buckets using a
    // realistic curve centered on baseRating, rather than dumping it all in one bucket.
    if (baseReviewCount > 0) {
      const weights = {};
      for (let star = 1; star <= 5; star++) {
        const dist = Math.abs(star - baseRating);
        weights[star] = Math.max(0.02, 1 - dist * 0.35);
      }
      const totalWeight = Object.values(weights).reduce((a,b) => a+b, 0);
      let allocated = 0;
      for (let star = 5; star >= 1; star--) {
        const share = star === 1
          ? baseReviewCount - allocated
          : Math.round((weights[star] / totalWeight) * baseReviewCount);
        counts[star] += Math.max(0, share);
        allocated += Math.max(0, share);
      }
    }

    const max = Math.max(...Object.values(counts), 1);
    return `
      <div class="review-summary">
        <div class="review-summary-big">
          <span class="rating-big">${avg.toFixed(1)}</span>
          ${starRating(avg)}
          <div class="review-count-label">${totalReviews} reviews</div>
        </div>
        <div class="review-bars">
          ${[5,4,3,2,1].map(n => `
            <div class="review-bar-row">
              <span>${n}★</span>
              <div class="review-bar-track"><div class="review-bar-fill" style="width:${Math.round((counts[n]/max)*100)}%"></div></div>
              <span>${counts[n]}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function hoursTable(hours) {
    if (!hours) return '';
    if (typeof hours === 'string') return `<p>${hours}</p>`;
    const dayIndex = new Date().getDay(); // 0 = Sunday
    const order = ['mon','tue','wed','thu','fri','sat','sun'];
    const todayKey = order[(dayIndex + 6) % 7];
    return `<table class="hours-table">
      ${WEEK_DAYS.map(d => `<tr class="${d.key === todayKey ? 'today' : ''}"><td>${d.label}</td><td>${hours[d.key] || '—'}</td></tr>`).join('')}
    </table>`;
  }

  function amenitiesList(amenities) {
    if (!amenities || !amenities.length) return '';
    const icons = {
      "Free Wi-Fi":"📶","Parking":"🅿️","Outdoor Seating":"🌤️","Private Rooms":"🚪","Card Payment":"💳",
      "Live Music":"🎵","Sea View":"🌊","Valet Parking":"🚘","Dress Code":"👔","Reservations":"📅",
      "Backgammon":"🎲","Hookah":"💨","Group Bookings":"👥","Pool":"🏊","Gym":"🏋️","Spa":"💆",
      "Business Center":"💼","Restaurant":"🍴","Bar":"🍸","DJ":"🎧","VIP Tables":"⭐","Coat Check":"🧥",
      "Concessions":"🍿","Accessible Seating":"♿","VIP Lounges":"⭐","Pitch Rental":"🥅","Floodlights":"💡",
      "Cafe":"☕","Picnic Area":"🧺","Stroller Friendly":"🍼","Water Park":"🌊","Rides":"🎢","Food Court":"🍔",
      "Gift Shop":"🎁","Educational Tours":"🧑‍🏫","IMAX":"🎬","3D":"🕶️","VIP Hall":"⭐","Snack Bar":"🍿",
      "Dolby Sound":"🔊","Ceramic Coating":"✨","Interior Detailing":"🧽","Waiting Lounge":"🛋️","Hand Wash":"🧼",
      "Pickup Service":"🚚","Photo Spots":"📸","VIP Cabins":"⭐","Guided Tours":"🧭","Museum Shop":"🛍️",
      "Bowling Lanes":"🎳","Arcade":"🕹️","Billiards":"🎱","Skate Rentals":"⛸️","Lessons":"📋",
      "Garden Seating":"🌳","Family Rooms":"👨‍👩‍👧","Takeaway":"🥡","Playground":"🛝","Walking Paths":"🚶",
      "Historic Setting":"🏛️","Courtyard Seating":"🏡","Mountain View":"⛰️","Breakfast Included":"🍳",
      "Workshops":"🛠️","Tastings":"🍯","Hiking Trail":"🥾","Scenic Views":"🏞️","Local Goods":"🧺",
      "Food Stalls":"🌽","Big Screens":"📺","Beer Selection":"🍺","Pool Table":"🎱","Natural Bridge":"🌉",
      "Local Guesthouses":"🏠","Apple Picking":"🍎","Local Products":"🛒","Family Friendly":"👨‍👩‍👧‍👦",
      "Herbal Teas":"🍵","Local Snacks":"🥨","Riverside Seating":"🏞️","Fresh Trout":"🐟","Historic Architecture":"🏛️",
      "Quiet Grounds":"🤫","Ball Pit":"🎈","Birthday Parties":"🎂","Photography Allowed":"📷","Courtyard":"🏡",
      "Play Area":"🧸","Snacks":"🍪","Digital Projection":"🎞️",
    };
    return `<div class="amenities-grid">${amenities.map(a => `<div class="amenity-item">${icons[a]||'•'} ${a}</div>`).join('')}</div>`;
  }

  function breadcrumb(items) {
    // items: [{label, href}] — last item has no href
    return `<div class="breadcrumb">${items.map((item, i) => {
      const sep = i > 0 ? '<span>/</span>' : '';
      if (item.href) return `${sep}<a href="${item.href}" data-route>${item.label}</a>`;
      return `${sep}<span>${item.label}</span>`;
    }).join('')}</div>`;
  }

  function pagination(current, total, baseUrl) {
    if (total <= 1) return '';
    let html = '<div class="pagination">';
    html += `<button class="page-btn" ${current<=1?'disabled':''} onclick="APP.goToPage(${current-1})">← Prev</button>`;
    const maxButtons = 7;
    let start = Math.max(1, current - 3);
    let end = Math.min(total, start + maxButtons - 1);
    if (end - start < maxButtons - 1) start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) {
      html += `<button class="page-btn ${i===current?'active':''}" onclick="APP.goToPage(${i})">${i}</button>`;
    }
    html += `<button class="page-btn" ${current>=total?'disabled':''} onclick="APP.goToPage(${current+1})">Next →</button>`;
    html += '</div>';
    return html;
  }

  function navBar() {
    const user = AUTH.getCurrentUser();
    return `
      <nav class="nav-bar" id="main-nav">
        <div class="nav-inner">
          <a href="/" data-route class="nav-logo"><span class="logo-mark">◈</span><span class="logo-text">KESF</span></a>
          <div class="nav-search-wrap">
            <div class="nav-search">
              <span class="search-icon">⌕</span>
              <input type="text" id="nav-search-input" placeholder="Search restaurants, hotels, activities..." onkeydown="if(event.key==='Enter')APP.doSearch(this.value)">
            </div>
          </div>
          <div class="nav-links">
            <a href="/explore" data-route class="nav-link">Explore</a>
            <a href="/cities" data-route class="nav-link">Cities</a>
            <a href="/about" data-route class="nav-link">About</a>
            ${user ? `
              <a href="/saved" data-route class="nav-link">Saved</a>
              <div class="nav-user-menu" onclick="APP.toggleUserMenu()">
                <img src="${user.avatar}" alt="${user.name}" class="nav-avatar">
                <div class="user-dropdown" id="user-dropdown">
                  <a href="/profile" data-route class="dropdown-item">My Profile</a>
                  ${user.userType === 'business' ? `<a href="/dashboard" data-route class="dropdown-item">Business Dashboard</a>` : ''}
                  <a href="/saved" data-route class="dropdown-item">Saved Places</a>
                  <div class="dropdown-divider"></div>
                  <button class="dropdown-item" onclick="AUTH.logout();ROUTER.navigate('/')">Sign Out</button>
                </div>
              </div>` : `
              <button class="nav-btn-outline" onclick="APP.showLogin()">LOG IN</button>
              <button class="nav-btn-filled" onclick="APP.showRegister()">SIGN UP</button>`}
          </div>
          <button class="nav-mobile-menu" onclick="APP.toggleMobileMenu()" aria-label="Menu">☰</button>
        </div>
        <div class="mobile-menu" id="mobile-menu">
          <a href="/explore" data-route class="mobile-link" onclick="APP.closeMobileMenu()">Explore</a>
          <a href="/cities" data-route class="mobile-link" onclick="APP.closeMobileMenu()">Cities</a>
          <a href="/about" data-route class="mobile-link" onclick="APP.closeMobileMenu()">About</a>
          ${user ? `
            <a href="/saved" data-route class="mobile-link" onclick="APP.closeMobileMenu()">Saved</a>
            <a href="/profile" data-route class="mobile-link" onclick="APP.closeMobileMenu()">Profile</a>
            ${user.userType === 'business' ? `<a href="/dashboard" data-route class="mobile-link" onclick="APP.closeMobileMenu()">Business Dashboard</a>` : ''}
            <button class="mobile-link" onclick="AUTH.logout();ROUTER.navigate('/')">Sign Out</button>` : `
            <button class="mobile-link" onclick="APP.closeMobileMenu();APP.showLogin()">Log In</button>
            <button class="mobile-link" onclick="APP.closeMobileMenu();APP.showRegister()">Sign Up</button>`}
        </div>
      </nav>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <div class="nav-logo" style="margin-bottom:12px"><span class="logo-mark">◈</span><span class="logo-text">KESF</span></div>
            <p>Discover the best of Azerbaijan — restaurants, tea houses, hotels, nightlife, sports, and family activities across Baku, Ganja, Sheki, and Quba.</p>
          </div>
          <div class="footer-links">
            <div class="footer-col">
              <h4>EXPLORE</h4>
              <a href="/cities" data-route>All Cities</a>
              <a href="/explore" data-route>All Places</a>
              <a href="/explore?category=restaurant" data-route>Restaurants</a>
              <a href="/explore?category=hotel" data-route>Hotels</a>
              <a href="/explore?category=nightlife" data-route>Nightlife</a>
              <a href="/explore?category=kids" data-route>Kids & Family</a>
            </div>
            <div class="footer-col">
              <h4>CITIES</h4>
              <a href="/city/baku" data-route>Baku</a>
              <a href="/city/ganja" data-route>Ganja</a>
              <a href="/city/sheki" data-route>Sheki</a>
              <a href="/city/quba" data-route>Quba</a>
            </div>
            <div class="footer-col">
              <h4>BUSINESS</h4>
              <a href="/business/register" data-route>Add Your Business</a>
              <a href="/dashboard" data-route>Business Dashboard</a>
              <a href="/business/login" data-route>Business Login</a>
            </div>
            <div class="footer-col">
              <h4>COMPANY</h4>
              <a href="/about" data-route>About Kesf</a>
              <a href="/contact" data-route>Contact</a>
              <a href="/privacy" data-route>Privacy Policy</a>
              <a href="/terms" data-route>Terms of Service</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 Kesf · Azerbaijan's Discovery Platform</span>
          <span class="footer-tagline">Built with ❤️ for Azerbaijan</span>
        </div>
      </footer>`;
  }

  return {
    starRating, _starClick, placeCard, toast, modal, closeModal, loadingSpinner, emptyState,
    reviewCard, reviewSummary, hoursTable, amenitiesList, breadcrumb, pagination,
    navBar, footer, getCategoryLabel, getCategoryIcon,
  };
})();
