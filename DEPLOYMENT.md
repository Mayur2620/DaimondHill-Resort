# Diamond Hill Resort — Deployment Guide

This document covers everything needed to take the Diamond Hill Resort website
(React/Vite frontend + Node/Express/MySQL backend) from this repository to a
live production deployment. No secrets are included below — copy the
`.env.example` files and fill in real values in your hosting provider's
environment variable settings, never in source control.

This phase deliberately does **not** include online payments, so nothing
below mentions Razorpay/Stripe/UPI or similar — that is a future phase.

---

## Current Go-Live Status (last checked 2026-09-09)

**NOT READY FOR PRODUCTION.** Nothing has been deployed to any live service.
This repository is fully prepared for deployment (build verified, configs in
place, no secrets exposed), but the following are genuinely outside what a
coding agent can do without you providing account access — see the full
final report delivered in the session for details:

- **No git repository exists yet.** `git status` returns "not a git
  repository". Both Netlify and Render deploy from a git remote (GitHub/
  GitLab/Bitbucket) — this needs to exist before either platform can be
  connected. See step 1 below.
- **No Netlify account/site connected.** Nothing was deployed there.
- **No Render (or other Node host) account/service connected.** Nothing was
  deployed there.
- **No production MySQL database provisioned.** The only working database is
  the local development one.
- **No production `JWT_SECRET`, Cloudinary, Google Places, or SMTP
  credentials exist anywhere** — the local `.env` has a strong dev
  `JWT_SECRET` but Cloudinary/Google Places/SMTP have never been configured,
  even in development.
- **No custom domain provided.**

### What you need to do, in order

1. **Create a git repository and push it to a remote** (GitHub is the most
   common choice): `git init`, commit, create a GitHub repo, `git push`. The
   `.gitignore` files (root, `frontend/`, `backend/`) already correctly
   exclude `node_modules`, `.env`, and `dist` — verified no secrets would be
   committed.
2. **Create/connect a Netlify site** to that repository — `netlify.toml` at
   the repo root already has the correct build settings; Netlify only needs
   the `VITE_API_URL` and `VITE_SITE_URL` environment variables set in its
   dashboard (Part D below) once you know your backend URL.
3. **Create/connect a Render web service** (or your preferred Node host) to
   the same repository — `render.yaml` at the repo root documents every
   setting and environment variable needed (no secrets stored in it); set
   the actual secret values in Render's dashboard.
4. **Provision a production MySQL database** (any provider) and set its
   credentials in the backend host's environment variables.
5. Run `npm run migrate` against that production database (after a backup —
   see Part M), then `npm run seed:admin` once with a strong, unique
   password set via `ADMIN_SEED_*` env vars.
6. Generate a real production `JWT_SECRET` yourself and set it in the
   backend host's environment — do not reuse the development value:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
7. Provide real Cloudinary, Google Places, and SMTP credentials if you want
   those features live (all three degrade gracefully if left unset — the
   site still works, just without image uploads / live reviews / booking
   emails).
8. Once steps 1–3 are done and both services are live, come back and this
   phase's remaining verification work (CORS, dynamic-route refresh, secret
   exposure, mobile/desktop checks, etc.) can be run against the real URLs.

---

## A. Production MySQL Setup

1. Provision a MySQL 8.x database with your provider of choice (PlanetScale,
   Railway, a managed MySQL on Render, RDS, or a self-managed VPS instance —
   the backend is not tied to any one provider).
2. Create a dedicated database and a dedicated database user (avoid `root`)
   with privileges scoped to that database only.
3. If your provider requires TLS (many managed providers do), note the
   connection details — you'll set `DB_SSL=true` in the backend environment
   (see Part D). This uses the driver's default certificate verification,
   never an "accept any certificate" override.
4. Take note of: host, port, database name, username, password. These become
   `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD`.

## B. Backend Deployment (Node/Express)

The backend is a plain Node/Express app (`backend/`) and is portable across
any Node hosting provider (Render, Railway, Fly.io, a VPS, etc.) — it is not
locked to a specific platform. A root-level `render.yaml` documents the exact
Render settings below (usable via Render's "New Blueprint" flow, or just
enter the same values manually in the dashboard — both work identically; no
secret values live in that file). General steps for a typical PaaS (Render/
Railway-style) deployment:

1. Point the service at the `backend/` directory of this repository.
2. Build/install command: `npm install`
3. Start command: `npm start` (runs `node src/server.js`)
4. Set all required environment variables (see Part D) in the platform's
   environment variable settings.
5. The server binds to `process.env.PORT` (falls back to `4000` only if
   unset) — most providers inject `PORT` automatically; don't hardcode it.
6. If the provider places the app behind exactly one reverse proxy hop (true
   for Render, Railway, and most PaaS setups), set `TRUST_PROXY=true` so
   rate limiting and logging see the real client IP rather than the proxy's.
   Leave this unset/false for anything else.
7. Deploy, then confirm `GET https://YOUR-BACKEND-DOMAIN/api/health` returns
   `{ "success": true, ... }`.

## C. Frontend Deployment (Netlify)

A root-level `netlify.toml` is already configured:

- **Base directory:** `frontend`
- **Build command:** `npm run build` (this automatically runs
  `prebuild` → `generate:seo`, which regenerates `robots.txt` and
  `sitemap.xml` from your configured `VITE_SITE_URL`/`VITE_API_URL` on every
  build — see Part D for those variables)
- **Publish directory:** `dist` (resolved as `frontend/dist`)
- SPA history fallback (`/* → /index.html 200`) is included, so direct
  browser loads/refreshes of routes like `/stay/valley-view-room` or
  `/admin/login` work correctly instead of 404ing.

Steps:

1. Connect this repository to Netlify (or run `netlify deploy` from the CLI
   pointed at the repo root — `netlify.toml` handles the rest).
2. Set the frontend environment variables in Netlify's site settings (Part
   D) — `VITE_API_URL` and `VITE_SITE_URL` at minimum.
3. Trigger a deploy. Netlify will run `npm install && npm run build` inside
   `frontend/` per the config above.
4. If deploying to a different static host instead of Netlify, replicate the
   same three things manually: base directory `frontend`, build command
   `npm run build`, and an SPA fallback rule equivalent to the one in
   `netlify.toml`.

## D. Environment Variables

Copy `backend/.env.example` → `backend/.env` and `frontend/.env.example` →
`frontend/.env` for local development. In production, set these directly in
your hosting provider's dashboard — never commit a real `.env` file.

### Backend (required)

| Variable | Notes |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | From Part A |
| `JWT_SECRET` | Long, random, unique. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. The server refuses to start in production with a missing/weak/placeholder value. |
| `FRONTEND_URL` | Your production frontend origin, e.g. `https://diamondhillresort.com`. Comma-separate multiple origins (e.g. bare domain + `www`) if needed. Used for CORS. |
| `PORT` | Usually injected automatically by the host — see Part B. |
| `NODE_ENV` | Set to `production`. |

### Backend (optional — each integration degrades gracefully if left blank)

| Variable | Notes |
|---|---|
| `TRUST_PROXY` | `true` only if deployed behind exactly one reverse proxy hop — see Part B.6. |
| `DB_CONNECTION_LIMIT` | Defaults to 10. Raise only if your MySQL plan comfortably allows it. |
| `DB_SSL` | `true` if your MySQL provider requires TLS. |
| `JWT_EXPIRES_IN` | Defaults to `8h`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Leave blank until Cloudinary is set up — admin image uploads simply stay unavailable until then. See Part G. |
| `CLOUDINARY_*_FOLDER` (6 vars) | Cloudinary folder names per content type — sensible defaults already set. |
| `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID` | Leave blank to disable live Google Reviews (the section hides itself). See Part H. |
| `GOOGLE_MAPS_FALLBACK_URL` | Public Maps listing link shown if the Places API is unavailable. |
| `EMAIL_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM_NAME`, `MAIL_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL` | Leave blank / `EMAIL_ENABLED=false` to run without booking emails — the booking system itself still works. See Part I. |
| `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | Only used by `npm run seed:admin` — see Part F. |

### Frontend (required)

| Variable | Notes |
|---|---|
| `VITE_API_URL` | Production backend URL + `/api`, e.g. `https://api.diamondhillresort.com/api`. Must be `https://`. |
| `VITE_SITE_URL` | Production frontend origin, no trailing slash, e.g. `https://diamondhillresort.com`. Used for canonical URLs, Open Graph/Twitter URLs, `robots.txt`'s `Sitemap:` line, and `sitemap.xml` generation. If left unset, the build simply omits canonical tags and skips generating `sitemap.xml` rather than guessing a domain — set this before your first real production build. |

Never hardcode either of these in source — both are read from `import.meta.env` everywhere they're used.

## E. Database Migrations

All schema changes since the initial schema live as individual, safe-to-rerun
files in `backend/database/migrations/*.sql` (each uses guarded
`information_schema` checks before any `ALTER`, and `CREATE TABLE IF NOT
EXISTS` for new tables — none of them can destroy existing data).

- **First-time setup of a brand-new database:** run `backend/database/schema.sql`
  directly (it already reflects the full current schema).
- **Upgrading an existing database:** from `backend/`, run:

  ```bash
  npm run migrate
  ```

  This applies any not-yet-applied file under `database/migrations/` in
  order, and records what it applied in a `schema_migrations` table so a
  repeat run only applies what's new. **Back up the database first** (Part
  35) — the script does not do this for you.

Do not run migrations automatically on every server boot; run `npm run
migrate` deliberately, as its own deployment step, after backing up.

## F. Admin Seed

Create the first admin account (safe to run more than once — it does
nothing if that email already exists):

```bash
cd backend
# Set ADMIN_SEED_NAME / ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD in .env first
npm run seed:admin
```

Use a strong, unique password. It's hashed with bcrypt before being stored;
the plaintext value is never logged.

## G. Cloudinary

1. Create a Cloudinary account (or use an existing one).
2. From the Cloudinary dashboard, copy the Cloud Name, API Key, and API
   Secret into `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` /
   `CLOUDINARY_API_SECRET` on the **backend** only. These must never reach
   the frontend.
3. No manual folder creation is needed — the backend creates images under
   `diamond-hill-resort/{stays,gallery,experiences,dining,site,packages}` on
   first upload (folder names are configurable via the `CLOUDINARY_*_FOLDER`
   variables if you want different paths).
4. Admin upload endpoints are already JWT-protected and validate file type
   (JPG/PNG/WebP), file size (5 MB), and the actual file signature (not just
   the claimed MIME type) — see `backend/src/middleware/upload.js`.

## H. Google Places (Live Reviews)

1. In Google Cloud Console, enable the **Places API** for your project.
2. Create an API key and **restrict it** to the Places API only (Google
   Cloud Console → Credentials → your key → API restrictions). If your host
   has a static outbound IP, also restrict by server IP.
3. Find your resort's Place ID (Google's
   [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id))
   and set `GOOGLE_PLACES_API_KEY` / `GOOGLE_PLACE_ID` on the **backend**
   only — this key must never be exposed to the frontend (no `VITE_*`
   variable for it exists, by design).
4. Optionally set `GOOGLE_MAPS_FALLBACK_URL` to your public Maps listing —
   shown if the Places API call fails.
5. Leave both blank to simply hide the live reviews section; nothing else
   breaks.

## I. SMTP (Booking Emails)

1. Use any standard SMTP provider (no provider-specific code — it's plain
   Nodemailer). Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`.
2. `SMTP_SECURE=true` only for an implicit-TLS port (typically 465);
   `SMTP_SECURE=false` lets STARTTLS negotiate on the usual 587.
3. Set `MAIL_FROM_NAME` / `MAIL_FROM_EMAIL` and, to receive new-booking
   notifications, `ADMIN_NOTIFICATION_EMAIL`.
4. Leave `EMAIL_ENABLED=false` (or leave SMTP vars blank) to run without
   email entirely — the booking system itself is unaffected either way, and
   a booking submission never fails because of an email problem.

## J. DNS / Domain

1. Point your domain's DNS at Netlify (frontend) per Netlify's custom domain
   instructions, and at your backend host (subdomain, e.g.
   `api.diamondhillresort.com`) per that provider's instructions.
2. Set `FRONTEND_URL` (backend) and `VITE_API_URL` / `VITE_SITE_URL`
   (frontend) to the real final domains once DNS is live.

## K. HTTPS

- Both the frontend (Netlify) and backend host should terminate SSL/TLS
  automatically — do not implement custom certificate handling inside
  Express.
- `VITE_API_URL` and `VITE_SITE_URL` must both be `https://` in production.
- Never deploy the API over plain HTTP in production.

## L. Post-Deployment Tests

After deploying, verify manually:

- [ ] `GET https://YOUR-BACKEND-DOMAIN/api/health` returns `success: true`
- [ ] Homepage loads at the production frontend URL
- [ ] A direct browser load (not a client-side nav) of `/stay`, a real
      `/stay/:slug`, `/packages`, `/gallery`, and `/admin/login` all return
      200, not 404 (confirms the SPA fallback is working)
- [ ] Submitting a test enquiry succeeds
- [ ] Submitting a test booking request succeeds and (if SMTP is
      configured) the guest + admin emails arrive
- [ ] Admin login works with the seeded account
- [ ] An admin image upload succeeds and the image appears on the public
      site
- [ ] Live Google Reviews render (if configured) or the section hides
      cleanly (if not)
- [ ] `https://YOUR-FRONTEND-DOMAIN/robots.txt` shows the real domain in its
      `Sitemap:` line, not `localhost`
- [ ] `https://YOUR-FRONTEND-DOMAIN/sitemap.xml` lists real production URLs

## Production Checklist

```
[ ] Production database created
[ ] Migrations applied (npm run migrate, after a backup)
[ ] Admin account seeded (npm run seed:admin, strong password)
[ ] Strong, unique JWT_SECRET configured (not a placeholder)
[ ] Cloudinary configured (or intentionally left blank)
[ ] Google Place ID verified (or intentionally left blank)
[ ] Google API key restricted to Places API (+ IP if applicable)
[ ] SMTP configured (or intentionally left blank / EMAIL_ENABLED=false)
[ ] FRONTEND_URL configured on the backend
[ ] VITE_API_URL / VITE_SITE_URL configured on the frontend
[ ] CORS verified (browser network tab shows no CORS errors from the real domain)
[ ] SSL working on both frontend and backend domains
[ ] Booking flow tested end-to-end on production
[ ] Booking/admin emails tested (if SMTP configured)
[ ] Google Reviews tested (if configured)
[ ] Admin login tested on production
[ ] Image upload tested on production
[ ] Dynamic route refresh tested (/stay/:slug, /admin/login, etc.)
[ ] sitemap.xml verified (real domain, real active stay/package URLs)
[ ] robots.txt verified (real domain in Sitemap:, /admin disallowed, site NOT fully disallowed)
[ ] /privacy-policy and /terms content reviewed/replaced by the resort's own legal wording
[ ] Real resort contact info, address, and social links entered (see PART 60 findings in the phase report)
[ ] Real stay pricing and package data entered (no "Contact for Price" left unintentionally)
[ ] Real resort photography replacing placeholder stock images
```

## M. Database Backups

No automated backup scheduler is implemented in this codebase — most managed
MySQL providers (PlanetScale, RDS, Railway, etc.) offer reliable automated
backups as a platform feature, which is a better fit than a custom in-app
scheduler. Recommended practice regardless of provider:

- **Before every migration:** take a manual backup/snapshot
  (`mysqldump` or your provider's snapshot feature) before running `npm run
  migrate` against production.
- **Periodic backups:** enable your provider's automated daily backups if
  available; otherwise schedule `mysqldump` via your host's own cron/scheduled
  jobs (outside this application).
- **Restore testing:** periodically restore a backup to a scratch database
  and confirm it's usable — an untested backup is not a reliable one.
