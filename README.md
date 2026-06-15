# Kesf ◈ Discover Azerbaijan

Kesf ("discovery" in Azerbaijani) is a Yelp-style discovery platform for
Azerbaijan — find restaurants, tea houses, hotels, nightlife, football &
sports venues, kids & family activities, cinemas, car washes, and general
activities across **Baku, Ganja, Sheki, and Quba**.

Built as a fast, dependency-free single-page application (vanilla JS, HTML,
CSS) so it runs anywhere — GitHub Pages, Netlify, Vercel, or any static host —
with an optional Node/Express + SQLite backend for real multi-device accounts.

## ✨ Features

- **Home, Explore, Cities, City Guides, Place Detail** pages with deep linking
  (every page has its own URL via the History API)
- **Search & filters** — by city, category, price, tags, verified status, and
  sort order, with pagination
- **Place detail pages** — photo gallery with lightbox, hours table,
  amenities, reviews with rating breakdown, "helpful" voting, similar places,
  map links, and share buttons
- **Accounts** — sign up / log in, save places, write reviews, edit profile,
  change password
- **Business accounts** — separate registration & login flow, dashboard with
  stats and an editable business profile, pending-verification badge
- **Static pages** — About, Contact (with working form), Privacy Policy, Terms
  of Service
- **Security** — salted/hashed passwords, rate-limited login, input
  sanitization, session expiry (see `js/auth.js`)
- **Responsive design** — mobile nav, responsive grids, mobile filter drawer
- **57 real, curated places** across 9 categories and 4 cities, with realistic
  hours, amenities, tags, and seed reviews

## 🗂 Project structure

```
kesf/
├── index.html              # SPA entry point
├── css/
│   └── main.css             # Full design system (Factory.ai + Hungry Tiger inspired)
├── js/
│   ├── data.js              # Places data (57 places, 4 cities, 9 categories)
│   ├── auth.js              # Client-side auth, sessions, reviews, bookmarks (localStorage)
│   ├── components.js        # Reusable UI: cards, modals, nav, footer, etc.
│   ├── router.js             # SPA router (History API, dynamic routes)
│   ├── pages.js              # Page renderers (home, explore, place, profile, ...)
│   └── app.js                # App controller — wires up all interactions
├── api/                     # OPTIONAL Node/Express + SQLite backend
│   ├── server.js
│   ├── routes/               # auth, reviews, bookmarks, business, contact
│   ├── middleware/            # JWT auth, validation
│   ├── data/                  # db.js (schema), seed.js (demo data)
│   └── README.md              # Backend setup & API docs
├── LICENSE
└── .gitignore
```

## 🚀 Quick start (frontend only)

No build step, no dependencies. Just serve the folder statically:

```bash
# Python
python3 -m http.server 8080

# or Node
npx serve .
```

Then open `http://localhost:8080`.

> **Note on routing:** because this is a single-page app using the History
> API, any static host needs to fall back to `index.html` for unknown paths
> (e.g. `/place/1`, `/explore`). Most hosts support this:
> - **GitHub Pages**: a `404.html` (identical copy of `index.html`) is
>   included for this. If you deploy to a project subpath
>   (`https://username.github.io/repo-name/`), change the absolute asset
>   paths in `index.html`/`404.html` from `/css/main.css`, `/js/*.js` to
>   `/repo-name/css/main.css`, `/js/*.js` etc., or deploy to a custom domain /
>   user site (`username.github.io`) where the root path works as-is.
> - **Netlify**: the included `_redirects` file (`/* /index.html 200`) handles
>   this automatically
> - **Vercel**: the included `vercel.json` rewrite rule handles this
>   automatically

A ready-to-use Node SPA server is included for local development — see
`api/README.md` if you want a real backend too.

## 🔐 Demo accounts

The frontend stores accounts in `localStorage`, so you can register your own
account directly from the **Sign Up** button. There are no pre-seeded
frontend accounts — every browser starts fresh.

If you set up the optional backend (`/api`), running `npm run seed` creates
demo accounts documented in `api/README.md`.

## 🧩 Tech notes

- **No frameworks** — vanilla JS modules (IIFEs) for clarity and zero build
  step
- **Design system** — CSS custom properties combine a Factory.ai-style
  monochrome/orange-accent system with warm neutral surfaces; see
  `css/main.css` `:root` for all tokens
- **Data model** — `js/data.js` exports `PLACES_DATA`, `CATEGORIES`,
  `CITIES`, `WEEK_DAYS`, and `SEED_REVIEWS`; every place has `hours` (per-day),
  `amenities`, `tags`, `photos`, and contact info
- **Security model** — see `js/auth.js`: salted password hashing, 7-day
  session expiry, 5-attempts/15-minute login rate limiting, input
  sanitization on all user-submitted text

## 🛣 Adding more cities or places

Edit `js/data.js`:

1. Add a new entry to `CITIES` with `id`, `name`, `nameAz`, `description`,
   `population`, `icon`
2. Add an array of places under `PLACES_DATA[your_city_id]`, following the
   existing shape (`id`, `name`, `category`, `subcategory`, `city`, `address`,
   `phone`, `website`, `rating`, `reviews`, `price`, `tags`, `description`,
   `hours`, `amenities`, `image`, `lat`, `lng`, `verified`, `popular`,
   `photos`)
3. IDs must be unique across the whole file — by convention each city uses a
   different hundred-block (Baku: 1–99, Ganja: 100–199, Sheki: 200–299, Quba:
   300–399, next city: 400–499, ...)

## 📄 License

MIT — see [LICENSE](LICENSE).
