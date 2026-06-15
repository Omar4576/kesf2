// ===== KESF PAGES =====

const PAGES = (() => {

  const PAGE_SIZE = 12;

  // ===== HOME PAGE =====
  function renderHome() {
    const allPlaces = Object.values(PLACES_DATA).flat();
    const popular = allPlaces.filter(p => p.popular).slice(0, 8);
    const topRated = [...allPlaces].sort((a, b) => b.rating - a.rating).slice(0, 6);
    const totalPlaces = allPlaces.length;
    const totalVerified = allPlaces.filter(p => p.verified).length;

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <!-- HERO -->
        <section class="hero-section">
          <div class="hero-inner">
            <div class="hero-left">
              <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">DISCOVER AZERBAIJAN</span></div>
              <h1 class="hero-headline">Find the best<br>places in<br><em>Azerbaijan</em></h1>
              <p class="hero-sub">Restaurants, tea houses, hotels, nightlife, activities, football and more — Kesf is your guide to the finest spots across Baku, Ganja, Sheki, and Quba.</p>
              <div class="hero-search-box">
                <div class="search-row">
                  <span class="search-icon-big">⌕</span>
                  <input type="text" id="hero-search" placeholder="Try 'restaurants in Baku' or 'hotels Sheki'..." onkeydown="if(event.key==='Enter')APP.doSearch(this.value)">
                  <button onclick="APP.doSearch(document.getElementById('hero-search').value)" class="search-btn">SEARCH</button>
                </div>
                <div class="quick-cats">
                  ${CATEGORIES.map(c => `<button class="quick-cat" onclick="ROUTER.navigate('/explore?category=${c.id}')">${c.icon} ${c.label}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="hero-right">
              <div class="hero-visual">
                <div class="terminal-window">
                  <div class="terminal-header">
                    <span class="traffic-dot red"></span>
                    <span class="traffic-dot yellow"></span>
                    <span class="traffic-dot green"></span>
                    <span class="terminal-title">kesf@azerbaijan: ~</span>
                  </div>
                  <div class="terminal-body">
                    <div class="terminal-line"><span class="t-prompt">›</span> <span class="t-cmd">searching</span> <span class="t-arg">"best places in Azerbaijan"</span></div>
                    <div class="terminal-line t-result">✓ Found ${totalPlaces} places across 4 cities</div>
                    <div class="terminal-line t-result">✓ ${totalVerified} verified listings</div>
                    <div class="terminal-line t-result">✓ 9 categories covered</div>
                    <div class="terminal-line"><span class="t-prompt">›</span> <span class="t-cmd">top result:</span></div>
                    <div class="terminal-block">
                      <div class="t-name">Çay Evi Old City</div>
                      <div class="t-rating">★★★★★ 4.9 · Tea House</div>
                      <div class="t-addr">İçərişəhər, Baku</div>
                    </div>
                    <div class="terminal-cursor">▊</div>
                  </div>
                </div>
                <div class="dot-constellation">
                  ${Array.from({length: 16}, (_,i) => `<span class="constellation-dot ${i%3===0?'dot-orange':''}" style="--d:${i*0.15}s"></span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- CITY SELECTOR -->
        <section class="cities-band">
          <div class="section-inner">
            <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">CITIES</span></div>
            <h2 class="section-heading">Explore by city</h2>
            <div class="cities-grid">
              ${CITIES.map(city => {
                const count = PLACES_DATA[city.id] ? PLACES_DATA[city.id].length : 0;
                return `
                <div class="city-card" onclick="ROUTER.navigate('/city/${city.id}')">
                  <div class="city-card-icon">${city.icon}</div>
                  <div class="city-card-info">
                    <h3>${city.name}</h3>
                    <p class="city-az">${city.nameAz}</p>
                    <p class="city-desc">${city.description}</p>
                    <span class="city-count">${count} places</span>
                  </div>
                  <span class="city-arrow">→</span>
                </div>
              `}).join('')}
            </div>
          </div>
        </section>

        <!-- CATEGORIES -->
        <section class="categories-section">
          <div class="section-inner">
            <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">CATEGORIES</span></div>
            <h2 class="section-heading">What are you looking for?</h2>
            <div class="categories-grid">
              ${CATEGORIES.map(c => `
                <div class="category-tile" onclick="ROUTER.navigate('/explore?category=${c.id}')">
                  <div class="cat-icon">${c.icon}</div>
                  <span class="cat-label">${c.label}</span>
                  <span class="cat-count">${Object.values(PLACES_DATA).flat().filter(p => p.category === c.id).length} places</span>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- POPULAR PLACES -->
        <section class="places-section">
          <div class="section-inner">
            <div class="section-header-row">
              <div>
                <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">POPULAR</span></div>
                <h2 class="section-heading">Popular right now</h2>
              </div>
              <a href="/explore" data-route class="see-all-link">SEE ALL →</a>
            </div>
            <div class="places-grid">
              ${popular.map(p => COMPONENTS.placeCard(p)).join('')}
            </div>
          </div>
        </section>

        <!-- TOP RATED -->
        <section class="places-section alt-bg">
          <div class="section-inner">
            <div class="section-header-row">
              <div>
                <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">TOP RATED</span></div>
                <h2 class="section-heading">Highest rated places</h2>
              </div>
              <a href="/explore?sort=rating" data-route class="see-all-link">SEE ALL →</a>
            </div>
            <div class="places-grid">
              ${topRated.map(p => COMPONENTS.placeCard(p)).join('')}
            </div>
          </div>
        </section>

        <!-- CTA BAND -->
        <section class="cta-band">
          <div class="section-inner cta-inner">
            <div>
              <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">BUSINESS OWNERS</span></div>
              <h2 class="cta-heading">List your business on Kesf</h2>
              <p>Reach thousands of locals and visitors exploring Azerbaijan. Free to list.</p>
            </div>
            <button onclick="ROUTER.navigate('/business/register')" class="cta-btn-filled">ADD YOUR BUSINESS →</button>
          </div>
        </section>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== EXPLORE PAGE =====
  function renderExplore(params = {}) {
    const allPlaces = Object.values(PLACES_DATA).flat();
    let filtered = [...allPlaces];

    if (params.category) filtered = filtered.filter(p => p.category === params.category);
    if (params.city) filtered = filtered.filter(p => p.city === params.city);
    if (params.q) {
      const q = params.q.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    if (params.price) filtered = filtered.filter(p => p.price === params.price);
    if (params.verified === '1') filtered = filtered.filter(p => p.verified);
    if (params.tag) filtered = filtered.filter(p => p.tags.includes(params.tag));

    if (params.sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else if (params.sort === 'reviews') filtered.sort((a, b) => b.reviews - a.reviews);
    else if (params.sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));

    // Pagination
    const totalResults = filtered.length;
    const page = Math.max(1, parseInt(params.page) || 1);
    const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    // All unique tags among current filtered set (for "refine by tag")
    const tagCounts = {};
    allPlaces.forEach(p => {
      if (params.category && p.category !== params.category) return;
      if (params.city && p.city !== params.city) return;
      p.tags.forEach(t => { tagCounts[t] = (tagCounts[t]||0)+1; });
    });
    const topTags = Object.entries(tagCounts).sort((a,b)=>b[1]-a[1]).slice(0, 10);

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner" style="padding-top:var(--space-5)">
          ${COMPONENTS.breadcrumb([
            { label: 'Home', href: '/' },
            { label: 'Explore' }
          ])}
        </div>
        <div class="explore-layout">
          <!-- SIDEBAR FILTERS -->
          <aside class="filters-sidebar" id="filters-sidebar">
            <div class="filters-header">
              <h2>Filters</h2>
              <button onclick="APP.clearFilters()" class="clear-btn">Clear all</button>
            </div>

            <div class="filter-group">
              <h3>City</h3>
              ${CITIES.map(c => `
                <label class="filter-option">
                  <input type="radio" name="city-filter" value="${c.id}" ${params.city === c.id ? 'checked' : ''} onchange="APP.applyFilter('city', this.value)">
                  <span>${c.icon} ${c.name}</span>
                </label>
              `).join('')}
              ${params.city ? `<label class="filter-option"><input type="radio" name="city-filter" onchange="APP.applyFilter('city','')"><span>All cities</span></label>` : ''}
            </div>

            <div class="filter-group">
              <h3>Category</h3>
              ${CATEGORIES.map(c => `
                <label class="filter-option">
                  <input type="radio" name="cat-filter" value="${c.id}" ${params.category === c.id ? 'checked' : ''} onchange="APP.applyFilter('category', this.value)">
                  <span>${c.icon} ${c.label}</span>
                </label>
              `).join('')}
              ${params.category ? `<label class="filter-option"><input type="radio" name="cat-filter" onchange="APP.applyFilter('category','')"><span>All categories</span></label>` : ''}
            </div>

            <div class="filter-group">
              <h3>Price</h3>
              ${['$', '$$', '$$$', '$$$$'].map(p => `
                <label class="filter-option">
                  <input type="radio" name="price-filter" value="${p}" ${params.price === p ? 'checked' : ''} onchange="APP.applyFilter('price', this.value)">
                  <span>${p}</span>
                </label>
              `).join('')}
              ${params.price ? `<label class="filter-option"><input type="radio" name="price-filter" onchange="APP.applyFilter('price','')"><span>Any price</span></label>` : ''}
            </div>

            <div class="filter-group">
              <h3>Other</h3>
              <label class="filter-option">
                <input type="checkbox" ${params.verified === '1' ? 'checked' : ''} onchange="APP.applyFilter('verified', this.checked ? '1' : '')">
                <span>✓ Verified only</span>
              </label>
            </div>

            ${topTags.length ? `
            <div class="filter-group">
              <h3>Popular Tags</h3>
              ${topTags.map(([tag,count]) => `
                <label class="filter-option">
                  <input type="radio" name="tag-filter" value="${tag}" ${params.tag === tag ? 'checked' : ''} onchange="APP.applyFilter('tag', this.value)">
                  <span>${tag} (${count})</span>
                </label>
              `).join('')}
              ${params.tag ? `<label class="filter-option"><input type="radio" name="tag-filter" onchange="APP.applyFilter('tag','')"><span>Clear tag</span></label>` : ''}
            </div>` : ''}

            <div class="filter-group">
              <h3>Sort by</h3>
              <label class="filter-option">
                <input type="radio" name="sort-filter" value="" ${!params.sort ? 'checked' : ''} onchange="APP.applyFilter('sort', '')">
                <span>Default</span>
              </label>
              <label class="filter-option">
                <input type="radio" name="sort-filter" value="rating" ${params.sort === 'rating' ? 'checked' : ''} onchange="APP.applyFilter('sort', 'rating')">
                <span>Highest Rated</span>
              </label>
              <label class="filter-option">
                <input type="radio" name="sort-filter" value="reviews" ${params.sort === 'reviews' ? 'checked' : ''} onchange="APP.applyFilter('sort', 'reviews')">
                <span>Most Reviewed</span>
              </label>
              <label class="filter-option">
                <input type="radio" name="sort-filter" value="name" ${params.sort === 'name' ? 'checked' : ''} onchange="APP.applyFilter('sort', 'name')">
                <span>Name (A–Z)</span>
              </label>
            </div>
          </aside>

          <!-- MAIN CONTENT -->
          <div class="explore-main">
            <div class="explore-topbar">
              <div class="explore-count">
                <strong>${totalResults}</strong> places found
                ${params.q ? `for <em>"${COMPONENTS.starRating ? '' : ''}${escapeHtml(params.q)}"</em>` : ''}
                ${params.city ? `in <em>${params.city.charAt(0).toUpperCase() + params.city.slice(1)}</em>` : ''}
                ${params.category ? `· <em>${COMPONENTS.getCategoryLabel(params.category)}</em>` : ''}
              </div>
              <button class="filter-mobile-toggle" onclick="APP.toggleFilters()">⚙ Filters</button>
            </div>

            ${pageItems.length === 0
              ? COMPONENTS.emptyState('🔍', 'No places found', 'Try adjusting your filters or search terms.', `<button onclick="APP.clearFilters()" class="btn-primary">Clear Filters</button>`)
              : `<div class="places-grid explore-grid">${pageItems.map(p => COMPONENTS.placeCard(p)).join('')}</div>`
            }
            ${COMPONENTS.pagination(safePage, totalPages)}
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
    if (params.q) {
      const navInput = document.getElementById('nav-search-input');
      if (navInput) navInput.value = params.q;
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== CITY PAGE =====
  function renderCity(params) {
    const city = CITIES.find(c => c.id === params.id);
    if (!city) { ROUTER.navigate('/cities'); return; }

    const places = PLACES_DATA[params.id] || [];
    const byCategory = {};
    places.forEach(p => {
      if (!byCategory[p.category]) byCategory[p.category] = [];
      byCategory[p.category].push(p);
    });
    const avgRating = places.length ? (places.reduce((s,p)=>s+p.rating,0) / places.length).toFixed(1) : '—';
    const verifiedCount = places.filter(p => p.verified).length;

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="city-hero" style="background: linear-gradient(135deg, #1f1d1c 0%, #3d3a39 100%)">
          <div class="city-hero-inner">
            ${COMPONENTS.breadcrumb([
              { label: 'Home', href: '/' },
              { label: 'Cities', href: '/cities' },
              { label: city.name }
            ]).replace('class="breadcrumb"', 'class="breadcrumb" style="color:rgba(255,255,255,0.5)"')}
            <div class="version-dot light"><span class="dot-orange"></span><span class="dot-label" style="color:#fafafa">CITY GUIDE</span></div>
            <h1 class="city-hero-title">${city.icon} ${city.name}<span class="city-az-hero">${city.nameAz}</span></h1>
            <p class="city-hero-sub">${city.description} · ${city.population} residents · ${places.length} listed places · ${avgRating} ★ average · ${verifiedCount} verified</p>
            <div class="city-hero-cats">
              ${Object.keys(byCategory).map(cat => `<button class="hero-cat-pill" onclick="ROUTER.navigate('/explore?city=${params.id}&category=${cat}')">${COMPONENTS.getCategoryLabel(cat)} (${byCategory[cat].length})</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="section-inner">
          ${Object.entries(byCategory).map(([cat, items]) => `
            <section class="city-category-section">
              <div class="section-header-row">
                <div>
                  <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">${COMPONENTS.getCategoryLabel(cat).toUpperCase()}</span></div>
                  <h2 class="section-heading">${COMPONENTS.getCategoryLabel(cat)} in ${city.name}</h2>
                </div>
                <a href="/explore?city=${params.id}&category=${cat}" data-route class="see-all-link">SEE ALL →</a>
              </div>
              <div class="places-grid">
                ${items.slice(0, 4).map(p => COMPONENTS.placeCard(p)).join('')}
              </div>
            </section>
          `).join('')}
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== CITIES LIST PAGE =====
  function renderCities() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="page-header">
          <div class="section-inner">
            ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Cities' }])}
            <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">EXPLORE</span></div>
            <h1 class="page-title">Cities in Azerbaijan</h1>
            <p class="page-sub">Explore ${CITIES.length} cities and discover hundreds of local places.</p>
          </div>
        </div>
        <div class="section-inner">
          <div class="cities-list">
            ${CITIES.map(city => {
              const places = PLACES_DATA[city.id] || [];
              const cats = [...new Set(places.map(p => p.category))];
              return `
                <div class="city-list-card" onclick="ROUTER.navigate('/city/${city.id}')">
                  <div class="city-list-icon">${city.icon}</div>
                  <div class="city-list-body">
                    <h2>${city.name} <span class="city-list-az">${city.nameAz}</span></h2>
                    <p>${city.description} · ${city.population} residents</p>
                    <div class="city-list-cats">
                      ${cats.map(c => `<span class="mini-badge">${COMPONENTS.getCategoryLabel(c)}</span>`).join('')}
                    </div>
                  </div>
                  <div class="city-list-stat">
                    <span class="city-list-count">${places.length}</span>
                    <span>places</span>
                  </div>
                  <span class="city-arrow">→</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== PLACE DETAIL PAGE =====
  function renderPlace(params) {
    const allPlaces = Object.values(PLACES_DATA).flat();
    const place = allPlaces.find(p => p.id == params.id);
    if (!place) { ROUTER.navigate('/explore'); return; }

    const reviews = AUTH.getReviewsForPlace(place.id);
    const userReviews = reviews.filter(r => !String(r.id).startsWith('seed'));
    const bookmarked = AUTH.isBookmarked(place.id);
    const userReview = AUTH.getUserReviewForPlace(place.id);
    const city = CITIES.find(c => c.id === place.city);

    const similar = allPlaces
      .filter(p => p.category === place.category && p.id !== place.id && p.city === place.city)
      .slice(0, 3);
    const similarFallback = similar.length < 3
      ? allPlaces.filter(p => p.category === place.category && p.id !== place.id && !similar.includes(p)).slice(0, 3 - similar.length)
      : [];
    const similarFinal = [...similar, ...similarFallback];

    const reviewsPerPage = 5;
    const reviewPage = Math.max(1, parseInt(params.rpage) || 1);
    const totalReviewPages = Math.max(1, Math.ceil(reviews.length / reviewsPerPage));
    const visibleReviews = reviews.slice(0, reviewPage * reviewsPerPage);

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner" style="padding-top:var(--space-5)">
          ${COMPONENTS.breadcrumb([
            { label: 'Home', href: '/' },
            { label: city ? city.name : 'Cities', href: `/city/${place.city}` },
            { label: COMPONENTS.getCategoryLabel(place.category), href: `/explore?city=${place.city}&category=${place.category}` },
            { label: place.name }
          ])}
        </div>

        <!-- PLACE HERO -->
        <div class="place-hero">
          <div class="place-photos">
            ${place.photos && place.photos.length > 0
              ? `<div class="place-photo-main" onclick="APP.openPhotoLightbox(${place.id},0)"><img src="${place.photos[0]}" alt="${place.name}" onerror="this.parentElement.innerHTML='<div class=\\'photo-placeholder\\'>${place.image}</div>'"></div>`
              : `<div class="place-photo-main photo-placeholder">${place.image}</div>`}
            ${place.photos && place.photos.length > 1
              ? `<div class="place-photo-grid">${place.photos.slice(1,5).map((img,i) => `<img src="${img}" alt="${place.name}" onclick="APP.openPhotoLightbox(${place.id},${i+1})">`).join('')}</div>`
              : ''}
          </div>
        </div>

        <div class="place-detail-layout">
          <!-- LEFT: MAIN INFO -->
          <div class="place-detail-main">
            <div class="place-detail-header">
              <div class="place-badges-row">
                <span class="category-badge large">${COMPONENTS.getCategoryLabel(place.category)}</span>
                <span class="mini-badge">${place.subcategory}</span>
                ${place.verified ? '<span class="verified-badge">✓ Verified</span>' : ''}
                ${place.popular ? '<span class="popular-badge">🔥 Popular</span>' : ''}
              </div>
              <div class="place-title-row">
                <h1 class="place-title">${place.name}</h1>
                <button class="bookmark-btn-large ${bookmarked ? 'active' : ''}" id="detail-bookmark" onclick="APP.toggleBookmark(${place.id}, this)">
                  ${bookmarked ? '♥ Saved' : '♡ Save'}
                </button>
              </div>
              <div class="place-rating-row">
                ${COMPONENTS.starRating(place.rating)}
                <span class="rating-big">${place.rating}</span>
                <span class="review-count-big">${place.reviews + userReviews.length} reviews</span>
                <span class="price-big">${place.price}</span>
              </div>
              <div class="place-tags">
                ${place.tags.map(t => `<a href="/explore?tag=${encodeURIComponent(t)}" data-route class="tag-pill">${t}</a>`).join('')}
              </div>
            </div>

            <div class="place-description">
              <h2>About</h2>
              <p>${place.description}</p>
              ${place.amenities && place.amenities.length ? `<h2 style="margin-top:var(--space-6)">Amenities</h2>${COMPONENTS.amenitiesList(place.amenities)}` : ''}
            </div>

            <!-- REVIEWS SECTION -->
            <div class="reviews-section">
              <div class="reviews-header">
                <h2>Reviews <span class="review-count-label">${place.reviews + userReviews.length}</span></h2>
                ${!userReview ? `<button class="btn-primary" onclick="APP.showReviewModal(${place.id})">Write a Review</button>` : `<span class="verified-badge">✓ You reviewed this place</span>`}
              </div>

              ${COMPONENTS.reviewSummary(reviews, place.rating, place.reviews)}

              ${reviews.length === 0
                ? `<div class="no-reviews">
                    <p>No community reviews yet. ${AUTH.getSession() ? 'Be the first to write one!' : 'Log in to be the first!'}</p>
                    ${!AUTH.getSession() ? `<button onclick="APP.showLogin()" class="btn-outline">Log In to Review</button>` : `<button onclick="APP.showReviewModal(${place.id})" class="btn-primary">Write a Review</button>`}
                  </div>`
                : `${visibleReviews.map(r => COMPONENTS.reviewCard(r)).join('')}
                   ${visibleReviews.length < reviews.length ? `<div class="reviews-load-more"><button class="btn-outline" onclick="APP.loadMoreReviews(${place.id})">Show more reviews (${reviews.length - visibleReviews.length} remaining)</button></div>` : ''}`}
            </div>

            <!-- SIMILAR PLACES -->
            ${similarFinal.length > 0 ? `
              <div class="similar-section">
                <h2>Similar places ${similar.length ? `in ${city ? city.name : ''}` : 'you might like'}</h2>
                <div class="similar-grid">
                  ${similarFinal.map(p => COMPONENTS.placeCard(p, true)).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- RIGHT: INFO SIDEBAR -->
          <aside class="place-info-sidebar">
            <div class="info-card">
              <h3>DETAILS</h3>
              <div class="info-row">
                <span class="info-icon">📍</span>
                <span>${place.address}</span>
              </div>
              ${place.phone ? `<div class="info-row">
                <span class="info-icon">📞</span>
                <a href="tel:${place.phone}" class="info-link">${place.phone}</a>
              </div>` : ''}
              ${place.website ? `<div class="info-row">
                <span class="info-icon">🌐</span>
                <a href="${place.website}" target="_blank" rel="noopener noreferrer" class="info-link">${place.website.replace(/^https?:\/\//,'')}</a>
              </div>` : ''}
              <div class="info-row">
                <span class="info-icon">💰</span>
                <span>${place.price} — ${getPriceLabel(place.price)}</span>
              </div>
              <div class="info-row">
                <span class="info-icon">🏙️</span>
                <span>${place.city.charAt(0).toUpperCase() + place.city.slice(1)}, Azerbaijan</span>
              </div>
            </div>

            <div class="info-card">
              <h3>HOURS</h3>
              ${COMPONENTS.hoursTable(place.hours)}
            </div>

            <div class="info-card">
              <h3>LOCATION</h3>
              <div class="map-placeholder" onclick="APP.openMaps(${place.lat}, ${place.lng}, '${place.name.replace(/'/g,"")}')">
                <div class="map-dot"></div>
                <p>${place.name}</p>
                <span class="map-btn">Open in Maps →</span>
              </div>
            </div>

            <div class="share-card">
              <h3>SHARE</h3>
              <div class="share-btns">
                <button onclick="APP.copyLink()" class="share-btn">🔗 Copy Link</button>
                <button onclick="APP.shareWhatsApp('${place.name.replace(/'/g,"")}')" class="share-btn">📱 WhatsApp</button>
              </div>
            </div>
          </aside>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
    // store current review page count for "load more"
    window._reviewPageState = window._reviewPageState || {};
    window._reviewPageState[place.id] = reviewPage;
  }

  function getPriceLabel(price) {
    const map = { '$': 'Budget-friendly', '$$': 'Moderate', '$$$': 'Upscale', '$$$$': 'Luxury', 'Free': 'Free entry' };
    return map[price] || 'Varies';
  }

  // ===== PROFILE PAGE =====
  function renderProfile(params, activeTab) {
    const user = AUTH.getCurrentUser();
    if (!user) { ROUTER.navigate('/'); APP.showLogin(); return; }

    const bookmarks = AUTH.getBookmarks();
    const allPlaces = Object.values(PLACES_DATA).flat();
    const savedPlaces = allPlaces.filter(p => bookmarks.includes(p.id));
    const tab = activeTab || 'saved';

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner profile-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'My Profile' }])}
          <div class="profile-header">
            <img src="${user.avatar}" alt="${user.name}" class="profile-avatar">
            <div class="profile-info">
              <h1>${user.name}</h1>
              <p class="profile-email">${user.email}</p>
              <div class="profile-stats">
                <span><strong>${user.reviewCount || 0}</strong> reviews</span>
                <span><strong>${savedPlaces.length}</strong> saved</span>
                ${user.userType === 'business' ? `<span class="business-badge">Business Account</span>` : ''}
                ${user.phone ? `<span>📞 ${user.phone}</span>` : ''}
              </div>
            </div>
          </div>

          <div class="profile-tabs">
            <button class="profile-tab ${tab==='saved'?'active':''}" onclick="APP.switchProfileTab('saved', this)">Saved Places</button>
            <button class="profile-tab ${tab==='reviews'?'active':''}" onclick="APP.switchProfileTab('reviews', this)">My Reviews</button>
            <button class="profile-tab ${tab==='account'?'active':''}" onclick="APP.switchProfileTab('account', this)">Account Settings</button>
          </div>

          <div id="profile-tab-saved" class="profile-tab-content ${tab!=='saved'?'hidden':''}">
            ${savedPlaces.length === 0
              ? COMPONENTS.emptyState('♡', 'No saved places yet', 'Tap the heart on any listing to save it.', `<button onclick="ROUTER.navigate('/explore')" class="btn-primary">Explore Places</button>`)
              : `<div class="places-grid">${savedPlaces.map(p => COMPONENTS.placeCard(p)).join('')}</div>`}
          </div>

          <div id="profile-tab-reviews" class="profile-tab-content ${tab!=='reviews'?'hidden':''}">
            ${renderUserReviews(user, allPlaces)}
          </div>

          <div id="profile-tab-account" class="profile-tab-content ${tab!=='account'?'hidden':''}">
            <div class="settings-card">
              <h3>Account Details</h3>
              <div class="settings-row">
                <label>Name</label>
                <input type="text" id="settings-name" value="${user.name}" class="settings-input">
              </div>
              <div class="settings-row">
                <label>Email</label>
                <input type="text" value="${user.email}" class="settings-input" disabled>
              </div>
              <div class="settings-row">
                <label>Phone</label>
                <input type="text" id="settings-phone" value="${user.phone || ''}" placeholder="+994 XX XXX XXXX" class="settings-input">
              </div>
              <div id="profile-update-msg"></div>
              <button onclick="APP.updateProfile()" class="btn-primary">Save Changes</button>
            </div>

            <div class="settings-card">
              <h3>Change Password</h3>
              <div class="settings-row">
                <label>Current</label>
                <input type="password" id="settings-current-password" class="settings-input">
              </div>
              <div class="settings-row">
                <label>New</label>
                <input type="password" id="settings-new-password" class="settings-input">
              </div>
              <div id="password-update-msg"></div>
              <button onclick="APP.changePassword()" class="btn-primary">Update Password</button>
            </div>

            <div class="settings-card danger-card">
              <h3>Sign Out</h3>
              <p>You will be signed out from this device.</p>
              <button onclick="AUTH.logout();ROUTER.navigate('/')" class="btn-danger">Sign Out</button>
            </div>
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  function renderUserReviews(user, allPlaces) {
    try {
      const reviews = JSON.parse(localStorage.getItem('kesf_reviews') || '[]').filter(r => r.userId === (AUTH.getSession()||{}).userId);
      if (!reviews.length) return COMPONENTS.emptyState('✍️', 'No reviews yet', 'Reviews you write will show up here.', `<button onclick="ROUTER.navigate('/explore')" class="btn-primary">Find a place to review</button>`);
      return reviews.sort((a,b)=>b.date-a.date).map(r => {
        const place = allPlaces.find(p => p.id === r.placeId);
        return `
          <div class="review-card">
            <div class="review-header">
              <div class="reviewer-avatar">${COMPONENTS.getCategoryIcon(place ? place.category : '')}</div>
              <div class="reviewer-info">
                <strong>${place ? `<a href="/place/${place.id}" data-route style="color:inherit">${place.name}</a>` : 'Unknown place'}</strong>
                <span class="review-date">${new Date(r.date).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}</span>
              </div>
              <div class="review-rating">${COMPONENTS.starRating(r.rating)}</div>
            </div>
            <p class="review-text">${r.text}</p>
          </div>`;
      }).join('');
    } catch(e) { return COMPONENTS.emptyState('✍️', 'No reviews yet', 'Reviews you write will show up here.'); }
  }

  // ===== SAVED PAGE =====
  function renderSaved() {
    const user = AUTH.getCurrentUser();
    if (!user) { APP.showLogin(); ROUTER.navigate('/'); return; }

    const bookmarks = AUTH.getBookmarks();
    const allPlaces = Object.values(PLACES_DATA).flat();
    const savedPlaces = allPlaces.filter(p => bookmarks.includes(p.id));

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="page-header">
          <div class="section-inner">
            ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Saved Places' }])}
            <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">YOUR LIST</span></div>
            <h1 class="page-title">Saved Places</h1>
            <p class="page-sub">${savedPlaces.length} places saved</p>
          </div>
        </div>
        <div class="section-inner">
          ${savedPlaces.length === 0
            ? COMPONENTS.emptyState('♡', 'Nothing saved yet', 'Save places you love to find them quickly later.', `<button onclick="ROUTER.navigate('/explore')" class="btn-primary">Explore Places</button>`)
            : `<div class="places-grid">${savedPlaces.map(p => COMPONENTS.placeCard(p)).join('')}</div>`}
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== BUSINESS DASHBOARD =====
  function renderDashboard() {
    const user = AUTH.getCurrentUser();
    if (!user || user.userType !== 'business') {
      ROUTER.navigate('/business/login');
      return;
    }
    const business = AUTH.getBusinessByOwner(user.id);
    const allPlaces = Object.values(PLACES_DATA).flat();
    const bookmarkCounts = (() => {
      try {
        const all = JSON.parse(localStorage.getItem('kesf_bookmarks') || '{}');
        let count = 0;
        Object.values(all).forEach(arr => { if (Array.isArray(arr)) count += arr.length; });
        return count;
      } catch(e) { return 0; }
    })();

    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner dashboard-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Business Dashboard' }])}
          <div class="dashboard-header">
            <div>
              <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">BUSINESS</span></div>
              <h1>Business Dashboard</h1>
              <p>${user.businessName} · ${CITIES.find(c=>c.id===user.businessCity)?.name || user.businessCity}</p>
            </div>
            <div class="dashboard-actions">
              ${!user.verified ? '<span class="pending-badge">⏳ Pending Verification</span>' : '<span class="verified-badge">✓ Verified</span>'}
            </div>
          </div>

          <div class="dashboard-stats">
            <div class="stat-card">
              <span class="stat-num">${business ? (business.views || 0) : 0}</span>
              <span class="stat-label">Profile Views</span>
            </div>
            <div class="stat-card">
              <span class="stat-num">${user.reviewCount || 0}</span>
              <span class="stat-label">Reviews Written</span>
            </div>
            <div class="stat-card">
              <span class="stat-num">${bookmarkCounts}</span>
              <span class="stat-label">Total Platform Saves</span>
            </div>
            <div class="stat-card">
              <span class="stat-num">—</span>
              <span class="stat-label">Avg Rating</span>
            </div>
          </div>

          <div class="dashboard-sections">
            <div class="dash-card">
              <h3>Business Info</h3>
              <div class="settings-row"><label>Business Name</label><input type="text" value="${business ? business.name : user.businessName}" class="settings-input" id="dash-bname"></div>
              <div class="settings-row"><label>Category</label>
                <select class="settings-input" id="dash-bcat">
                  ${CATEGORIES.map(c => `<option value="${c.id}" ${(business?business.category:user.businessCategory) === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
                </select>
              </div>
              <div class="settings-row"><label>City</label>
                <select class="settings-input" id="dash-bcity">
                  ${CITIES.map(c => `<option value="${c.id}" ${(business?business.city:user.businessCity) === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                </select>
              </div>
              <div class="settings-row"><label>Address</label><input type="text" placeholder="Your business address" class="settings-input" id="dash-baddr" value="${business ? business.address : ''}"></div>
              <div class="settings-row"><label>Phone</label><input type="text" placeholder="+994 XX XXX XXXX" class="settings-input" id="dash-bphone" value="${business ? business.phone : ''}"></div>
              <div class="settings-row"><label>Website</label><input type="text" placeholder="https://..." class="settings-input" id="dash-bwebsite" value="${business ? business.website || '' : ''}"></div>
              <div class="settings-row"><label>Description</label><textarea class="settings-input settings-textarea" id="dash-bdesc" placeholder="Tell customers about your business...">${business ? business.description || '' : ''}</textarea></div>
              <div id="dash-save-msg"></div>
              <button onclick="APP.saveBusiness()" class="btn-primary">Save Changes</button>
            </div>

            <div class="dash-card">
              <h3>Listing Preview</h3>
              <p class="muted-text" style="margin-bottom:var(--space-4)">This is how your business information appears to Kesf visitors. Verified businesses with complete profiles rank higher in search.</p>
              <div class="dash-listing-row">
                <div class="dash-listing-icon">${COMPONENTS.getCategoryIcon(business ? business.category : user.businessCategory)}</div>
                <div class="dash-listing-info">
                  <strong>${business ? business.name : user.businessName}</strong>
                  <span>${COMPONENTS.getCategoryLabel(business ? business.category : user.businessCategory)} · ${CITIES.find(c=>c.id===(business?business.city:user.businessCity))?.name || ''}</span>
                </div>
                ${user.verified ? '<span class="verified-badge">✓</span>' : '<span class="pending-badge">⏳</span>'}
              </div>
              ${!user.verified ? `<div class="form-hint" style="margin-top:var(--space-3)">Your business is pending verification by the Kesf team. Complete your profile to speed up the review — verification typically completes within 2–3 business days.</div>` : ''}
              <h3 style="margin-top:var(--space-6)">Tips to Get Discovered</h3>
              <ul style="margin:0;padding-left:18px;color:var(--color-iron-caption);font-size:var(--text-body-sm);line-height:1.8">
                <li>Add a complete description and accurate hours</li>
                <li>Keep your contact info and address up to date</li>
                <li>Encourage happy customers to leave reviews on your Kesf listing</li>
                <li>Respond to reviews — businesses that engage rank higher</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== BUSINESS REGISTER PAGE =====
  function renderBusinessRegister() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="auth-page">
          <div class="auth-card">
            <div class="auth-logo"><span class="logo-mark">◈</span> KESF FOR BUSINESS</div>
            <div class="version-dot" style="margin-bottom:8px"><span class="dot-orange"></span><span class="dot-label">FOR BUSINESSES</span></div>
            <h1 class="auth-title">List your business</h1>
            <p class="auth-sub">Join businesses across Azerbaijan on Kesf. Free to list, with a dedicated dashboard to manage your profile.</p>
            <div id="biz-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Your Name</label>
                  <input type="text" id="biz-name" placeholder="Your full name" class="form-input">
                </div>
                <div class="form-group">
                  <label>Phone</label>
                  <input type="text" id="biz-phone" placeholder="+994 XX XXX XXXX" class="form-input">
                </div>
              </div>
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" id="biz-email" placeholder="you@business.com" class="form-input">
              </div>
              <div class="form-group">
                <label>Password</label>
                <input type="password" id="biz-password" placeholder="Min. 8 characters with letters & numbers" class="form-input" oninput="APP.updatePasswordStrength(this.value,'biz-strength')">
                <div class="password-strength" id="biz-strength"><span></span><span></span><span></span><span></span><span></span></div>
              </div>
              <div class="form-group">
                <label>Business Name</label>
                <input type="text" id="biz-bname" placeholder="Your restaurant / hotel / etc." class="form-input">
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Business Type</label>
                  <select id="biz-bcat" class="form-input">
                    ${CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label>City</label>
                  <select id="biz-bcity" class="form-input">
                    ${CITIES.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label>Business Address</label>
                <input type="text" id="biz-baddr" placeholder="Street address" class="form-input">
              </div>
              <div class="form-group">
                <label>Business Phone</label>
                <input type="text" id="biz-bphone" placeholder="+994 XX XXX XXXX" class="form-input">
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea id="biz-bdesc" placeholder="Tell customers what makes your business special..." class="form-input review-textarea"></textarea>
              </div>
              <div class="checkbox-row" style="margin-bottom:var(--space-4)">
                <input type="checkbox" id="biz-terms">
                <label for="biz-terms" style="margin:0;font-family:var(--font-primary);font-size:var(--text-body-sm);text-transform:none;letter-spacing:0;color:var(--color-iron-caption)">I agree to Kesf's <a href="/terms" data-route class="link-btn">Terms of Service</a> and <a href="/privacy" data-route class="link-btn">Privacy Policy</a></label>
              </div>
              <div id="biz-error" class="form-error hidden"></div>
              <button onclick="APP.registerBusiness()" class="btn-primary btn-block">CREATE BUSINESS ACCOUNT →</button>
              <p class="auth-switch">Already have a business account? <button onclick="ROUTER.navigate('/business/login')" class="link-btn">Log in</button></p>
              <div class="auth-divider"><span>OR</span></div>
              <p class="auth-switch">Looking to discover places instead? <button onclick="APP.showRegister()" class="link-btn">Create a personal account →</button></p>
            </div>
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== BUSINESS LOGIN PAGE =====
  function renderBusinessLogin() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="auth-page">
          <div class="auth-card">
            <div class="auth-logo"><span class="logo-mark">◈</span> KESF FOR BUSINESS</div>
            <div class="version-dot" style="margin-bottom:8px"><span class="dot-orange"></span><span class="dot-label">BUSINESS LOGIN</span></div>
            <h1 class="auth-title">Welcome back</h1>
            <p class="auth-sub">Sign in to manage your business listing, view stats, and respond to reviews.</p>
            <div class="form-group">
              <label>Email</label>
              <input type="email" id="bizlogin-email" placeholder="you@business.com" class="form-input" onkeydown="if(event.key==='Enter')APP.doBusinessLogin()">
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" id="bizlogin-password" placeholder="Your password" class="form-input" onkeydown="if(event.key==='Enter')APP.doBusinessLogin()">
            </div>
            <div id="bizlogin-error" class="form-error hidden"></div>
            <button onclick="APP.doBusinessLogin()" class="btn-primary btn-block">LOG IN →</button>
            <p class="auth-switch">Don't have a business account? <button onclick="ROUTER.navigate('/business/register')" class="link-btn">Register your business</button></p>
            <div class="auth-divider"><span>OR</span></div>
            <p class="auth-switch">Looking for a personal account? <button onclick="APP.showLogin()" class="link-btn">Log in here →</button></p>
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
    setTimeout(() => document.getElementById('bizlogin-email')?.focus(), 100);
  }

  // ===== ABOUT PAGE =====
  function renderAbout() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner static-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'About' }])}
          <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">ABOUT KESF</span></div>
          <h1>Discover Azerbaijan, place by place</h1>
          <p>Kesf ("discovery" in Azerbaijani) is a platform built to help locals and visitors find the best restaurants, tea houses, hotels, nightlife spots, family activities, sports venues, and more — across Baku, Ganja, Sheki, and Quba.</p>
          <p>We started Kesf because Azerbaijan's incredible variety of places — from centuries-old caravanserais to rooftop bars overlooking the Caspian — deserved a home-grown discovery platform built specifically for this country, with real reviews from real people.</p>

          <h2>What you can do on Kesf</h2>
          <ul>
            <li>Search and filter places by city, category, price, and tags</li>
            <li>Read verified business details: hours, amenities, contact info, and location</li>
            <li>Leave ratings and reviews to help others decide</li>
            <li>Save your favorite places to a personal list</li>
            <li>List your business for free and manage it from a dedicated dashboard</li>
          </ul>

          <h2>Our Coverage</h2>
          <p>Kesf currently covers ${Object.values(PLACES_DATA).flat().length} places across ${CITIES.length} cities — Baku, Ganja, Sheki, and Quba — spanning ${CATEGORIES.length} categories including restaurants, tea houses, hotels, nightlife, cinemas, car washes, sports venues, kids &amp; family activities, and general activities. We're adding new cities and categories regularly.</p>

          <h2>Our Team</h2>
          <p>Kesf is built by a small team passionate about Azerbaijan's food, culture, and hospitality scene.</p>
          <div class="team-grid">
            <div class="team-card"><div class="team-avatar">👩‍💻</div><strong>Aysel</strong><div class="muted-text">Product</div></div>
            <div class="team-card"><div class="team-avatar">👨‍💻</div><strong>Tural</strong><div class="muted-text">Engineering</div></div>
            <div class="team-card"><div class="team-avatar">🧑‍🎨</div><strong>Nigar</strong><div class="muted-text">Design</div></div>
            <div class="team-card"><div class="team-avatar">🧑‍💼</div><strong>Farid</strong><div class="muted-text">Partnerships</div></div>
          </div>

          <h2>Get in touch</h2>
          <p>Have feedback, found incorrect info, or want to add your business? <a href="/contact" data-route class="link-btn">Contact us</a> — we'd love to hear from you.</p>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== CONTACT PAGE =====
  function renderContact() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner static-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Contact' }])}
          <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">GET IN TOUCH</span></div>
          <h1>Contact Kesf</h1>
          <p>Questions, feedback, or business inquiries — send us a message and we'll get back to you as soon as we can.</p>

          <div class="contact-grid">
            <div>
              <div class="form-group">
                <label>Your Name</label>
                <input type="text" id="contact-name" placeholder="Your full name" class="form-input">
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" id="contact-email" placeholder="you@example.com" class="form-input">
              </div>
              <div class="form-group">
                <label>Subject</label>
                <select id="contact-subject" class="form-input">
                  <option value="general">General Inquiry</option>
                  <option value="business">Business Listing</option>
                  <option value="correction">Report Incorrect Info</option>
                  <option value="feedback">Feedback / Suggestion</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div class="form-group">
                <label>Message</label>
                <textarea id="contact-message" placeholder="How can we help?" class="form-input review-textarea"></textarea>
              </div>
              <div id="contact-msg"></div>
              <button onclick="APP.submitContact()" class="btn-primary">SEND MESSAGE</button>
            </div>
            <div>
              <h2 style="margin-top:0">Other ways to reach us</h2>
              <div class="info-card" style="margin-bottom:var(--space-4)">
                <h3>EMAIL</h3>
                <div class="info-row"><span class="info-icon">✉️</span><a href="mailto:hello@kesf.az" class="info-link">hello@kesf.az</a></div>
                <div class="info-row"><span class="info-icon">🏢</span><a href="mailto:business@kesf.az" class="info-link">business@kesf.az</a></div>
              </div>
              <div class="info-card">
                <h3>OFFICE</h3>
                <div class="info-row"><span class="info-icon">📍</span><span>Baku, Azerbaijan</span></div>
                <div class="info-row"><span class="info-icon">🕐</span><span>Mon–Fri, 09:00–18:00 (GMT+4)</span></div>
              </div>
            </div>
          </div>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== PRIVACY PAGE =====
  function renderPrivacy() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner static-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }])}
          <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">LEGAL</span></div>
          <h1>Privacy Policy</h1>
          <p>Last updated: January 2026</p>
          <p>This Privacy Policy describes how Kesf ("we", "us") collects, uses, and protects information when you use our platform to discover places across Azerbaijan.</p>

          <h2>Information We Collect</h2>
          <ul>
            <li><strong>Account information:</strong> name, email address, and password (stored as a salted hash, never in plain text)</li>
            <li><strong>Profile activity:</strong> saved places, reviews and ratings you submit, and business listings you manage</li>
            <li><strong>Usage data:</strong> pages visited and searches performed, used to improve recommendations</li>
          </ul>

          <h2>How We Use Your Information</h2>
          <ul>
            <li>To provide core features such as saving places and submitting reviews</li>
            <li>To operate business dashboards for verified business accounts</li>
            <li>To improve search relevance and platform performance</li>
            <li>To communicate with you about your account or in response to inquiries</li>
          </ul>

          <h2>Data Storage &amp; Security</h2>
          <p>Passwords are salted and hashed before storage. We apply rate limiting to login attempts to reduce the risk of automated attacks. Reasonable technical measures are used to protect your data, but no system is completely secure, and we encourage using a unique, strong password for your Kesf account.</p>

          <h2>Your Choices</h2>
          <ul>
            <li>You can update your account details at any time from your profile settings</li>
            <li>You can remove saved places from your list at any time</li>
            <li>You can request account deletion by contacting us at hello@kesf.az</li>
          </ul>

          <h2>Cookies &amp; Local Storage</h2>
          <p>Kesf uses browser local storage to keep you signed in and to remember your saved places and preferences on this device. Clearing your browser data will sign you out and remove locally stored preferences.</p>

          <h2>Contact</h2>
          <p>Questions about this policy can be sent to <a href="mailto:hello@kesf.az" class="link-btn">hello@kesf.az</a> or via our <a href="/contact" data-route class="link-btn">contact page</a>.</p>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  // ===== TERMS PAGE =====
  function renderTerms() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <main>
        <div class="section-inner static-page">
          ${COMPONENTS.breadcrumb([{ label: 'Home', href: '/' }, { label: 'Terms of Service' }])}
          <div class="version-dot"><span class="dot-orange"></span><span class="dot-label">LEGAL</span></div>
          <h1>Terms of Service</h1>
          <p>Last updated: January 2026</p>
          <p>By accessing or using Kesf, you agree to the following terms. Please read them carefully.</p>

          <h2>Using Kesf</h2>
          <ul>
            <li>You must be at least 16 years old to create an account</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials</li>
            <li>You agree to provide accurate information when registering an account or business listing</li>
          </ul>

          <h2>Reviews &amp; Content</h2>
          <ul>
            <li>Reviews must reflect a genuine experience with the place being reviewed</li>
            <li>You may not post defamatory, hateful, or misleading content</li>
            <li>Kesf reserves the right to remove content that violates these terms</li>
            <li>One review per account per place</li>
          </ul>

          <h2>Business Listings</h2>
          <ul>
            <li>Business accounts must accurately represent a real, operating business</li>
            <li>Business owners are responsible for keeping their listing information up to date</li>
            <li>Verification may be requested before a "Verified" badge is granted</li>
            <li>Kesf reserves the right to suspend listings that contain false information</li>
          </ul>

          <h2>Limitation of Liability</h2>
          <p>Kesf provides information about third-party businesses "as is". We do not guarantee the accuracy of hours, pricing, or availability — always confirm details directly with the business before visiting.</p>

          <h2>Changes to These Terms</h2>
          <p>We may update these terms from time to time. Continued use of Kesf after changes constitutes acceptance of the revised terms.</p>

          <h2>Contact</h2>
          <p>Questions about these terms can be sent to <a href="mailto:hello@kesf.az" class="link-btn">hello@kesf.az</a>.</p>
        </div>
      </main>
      ${COMPONENTS.footer()}
    `;
    initNavBehavior();
  }

  function initNavBehavior() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    const handleScroll = () => {
      nav.classList.toggle('nav-scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  return {
    PAGE_SIZE,
    renderHome,
    renderExplore,
    renderCity,
    renderCities,
    renderPlace,
    renderProfile,
    renderSaved,
    renderDashboard,
    renderBusinessRegister,
    renderBusinessLogin,
    renderAbout,
    renderContact,
    renderPrivacy,
    renderTerms,
    initNavBehavior,
    escapeHtml,
    getPriceLabel,
  };
})();
