# Kesf API (optional backend)

This is an optional Node.js/Express backend for Kesf. **The frontend works
without this** — it runs entirely on static files (`index.html`, `/css`,
`/js`) and uses `localStorage` for accounts, reviews, and bookmarks, which is
perfect for GitHub Pages or any static host.

Use this backend when you're ready to move from local-storage demo data to a
real, persistent, multi-device database with proper server-side security.

## What it provides

- **Authentication** — registration, login, JWT sessions, password hashing
  with bcrypt, rate-limited login attempts
- **Reviews** — create/list reviews per place, "helpful" voting, one review
  per user per place
- **Bookmarks** — save/unsave places per account
- **Business accounts** — registration, profile management, view counters
- **Contact form** — stores messages with basic rate limiting

Place listings themselves (restaurants, hotels, etc.) remain in
`/js/data.js` on the frontend — the API only stores user-generated data keyed
by the numeric place IDs from that file.

## Setup

```bash
cd api
npm install
cp .env.example .env   # then edit .env — set a real JWT_SECRET
npm run seed           # optional: creates demo accounts
npm start
```

The API listens on `http://localhost:4000` by default (`PORT` in `.env`).

### Demo accounts (after `npm run seed`)

| Email | Password | Type |
|---|---|---|
| aysel@example.com | Password123 | user |
| james@example.com | Password123 | user |
| owner@example.com | Password123 | business (Firuze Restaurant) |

## Endpoints

All endpoints are prefixed with `/api`.

### Auth
- `POST /api/auth/register` — `{ name, email, password, phone?, userType?, ...business fields }`
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`
- `GET /api/auth/me` — requires `Authorization: Bearer <token>`
- `PATCH /api/auth/me` — `{ name?, phone? }`
- `POST /api/auth/change-password` — `{ currentPassword, newPassword }`

### Reviews
- `GET /api/places/:placeId/reviews?page=1&pageSize=5`
- `GET /api/places/:placeId/reviews/me` (auth)
- `POST /api/places/:placeId/reviews` — `{ rating, text }` (auth)
- `POST /api/reviews/:reviewId/helpful` (auth, toggles vote)
- `GET /api/users/me/reviews` (auth)

### Bookmarks (auth required)
- `GET /api/bookmarks` → `{ placeIds: [...] }`
- `POST /api/bookmarks/:placeId/toggle`

### Business (auth + business account required)
- `GET /api/business/me`
- `PATCH /api/business/me` — `{ name?, category?, city?, address?, phone?, website?, description? }`
- `POST /api/business/:id/view` — increments view counter (public)

### Contact
- `POST /api/contact` — `{ name, email, subject?, message }`

## Security notes

- Passwords are hashed with `bcryptjs` (cost factor 12)
- JWTs are signed with `JWT_SECRET` — **set a strong random value in production**
  (`openssl rand -hex 32`)
- Login is rate-limited per email (default: 5 attempts / 15 minutes, configurable via `.env`)
- `helmet` sets sensible security headers; `cors` restricts origins via `CORS_ORIGIN`
- All user input is sanitized and length-limited before storage
- SQLite database file (`data/kesf.db`) is gitignored — don't commit real user data

## Wiring up the frontend

The current frontend (`/js/auth.js`) talks to `localStorage` directly. To use
this API instead, replace the bodies of `AUTH.loginUser`, `AUTH.registerUser`,
`AUTH.addReview`, `AUTH.toggleBookmark`, etc. with `fetch()` calls to these
endpoints, storing the returned JWT in `localStorage` under a single
`kesf_token` key and sending it as `Authorization: Bearer <token>` on
subsequent requests. The rest of the app (router, pages, components) does not
need to change since it only calls through the `AUTH` module.
