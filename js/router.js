// ===== KESF ROUTER =====
// Single-page application router with history API

const ROUTER = (() => {
  let routes = {};
  let currentRoute = null;
  let beforeEach = null;

  function register(path, handler) {
    routes[path] = handler;
  }

  function navigate(path, pushState = true) {
    if (pushState) {
      history.pushState({ path }, '', path);
    }

    // Parse path and query string
    const [pathname, queryString] = path.split('?');
    const params = {};
    if (queryString) {
      queryString.split('&').forEach(pair => {
        const [key, val] = pair.split('=');
        if (!key) return;
        params[decodeURIComponent(key)] = decodeURIComponent((val || '').replace(/\+/g, ' '));
      });
    }

    // Match route (support dynamic segments like /place/:id)
    let handler = null;
    let routeParams = {};
    const pathParts = pathname.split('/');

    // Try exact matches first, then dynamic
    for (const [routePath, routeHandler] of Object.entries(routes)) {
      const routeParts = routePath.split('/');
      if (routeParts.length !== pathParts.length) continue;
      let match = true;
      const localParams = {};
      for (let i = 0; i < routeParts.length; i++) {
        if (routeParts[i].startsWith(':')) {
          localParams[routeParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
        } else if (routeParts[i] !== pathParts[i]) {
          match = false;
          break;
        }
      }
      if (match) {
        handler = routeHandler;
        routeParams = localParams;
        break;
      }
    }

    if (handler) {
      currentRoute = { path: pathname, params: { ...routeParams, ...params } };
      if (beforeEach) beforeEach(currentRoute);
      handler(currentRoute.params);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      currentRoute = { path: pathname, params };
      render404();
    }
  }

  function init() {
    window.addEventListener('popstate', () => {
      navigate(location.pathname + location.search, false);
    });

    // Intercept all internal links
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-route]');
      if (link) {
        e.preventDefault();
        const href = link.getAttribute('href');
        if (href && href !== location.pathname + location.search) {
          navigate(href);
        } else if (href === location.pathname) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    });
  }

  function render404() {
    document.getElementById('app').innerHTML = `
      ${COMPONENTS.navBar()}
      <div style="min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-primary);color:var(--color-ink);text-align:center;padding:40px 20px">
        <div style="font-size:64px;margin-bottom:16px">🧭</div>
        <h1 style="font-size:32px;font-weight:400;letter-spacing:-0.03em;margin:0 0 8px">Page not found</h1>
        <p style="color:var(--color-iron-caption);margin:0 0 24px;font-size:14px">That page doesn't exist in Kesf. It might have moved, or the link may be broken.</p>
        <button onclick="ROUTER.navigate('/')" class="btn-primary">GO HOME</button>
      </div>
      ${COMPONENTS.footer()}
    `;
  }

  function getCurrentRoute() { return currentRoute; }
  function onBeforeEach(fn) { beforeEach = fn; }

  return { register, navigate, init, getCurrentRoute, onBeforeEach };
})();
