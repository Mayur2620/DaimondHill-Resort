# Diamond Hill Resort — Backend

Node.js + Express + MySQL API for the Diamond Hill Resort website (Koyana, Maharashtra).

This phase covers: server foundation, database schema, a health-check endpoint,
the public enquiry ("Plan Your Koyana Getaway") API, and admin authentication +
protected enquiry-management/dashboard APIs. The React admin dashboard UI, Stay/
Gallery content management, image uploads, live Google Reviews, and payments are
**not** part of this phase.

## Local setup

1. **Create the MySQL database and tables.**

   Using the MySQL client:

   ```
   mysql -u root -p < database/schema.sql
   ```

   Or open `database/schema.sql` in MySQL Workbench / another client and run it.
   It's safe to re-run — every table uses `CREATE TABLE IF NOT EXISTS`.

2. **Copy the environment template and fill in your values.**

   ```
   cp .env.example .env
   ```

   Then edit `.env` — see [Environment variables](#environment-variables) below
   for what each one means. Never commit `.env` — it's already in `.gitignore`.

3. **Install dependencies.**

   ```
   npm install
   ```

4. **Create the first admin account.**

   ```
   npm run seed:admin
   ```

   See [Admin setup](#admin-setup) below.

5. **Run the server.**

   ```
   npm run dev
   ```

   The API starts on **http://localhost:4000**. On startup it verifies the MySQL
   connection and logs a success message before accepting requests.

## Environment variables

```
PORT=4000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=diamond_hill_resort

FRONTEND_URL=http://localhost:5173

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=8h

ADMIN_SEED_NAME=Diamond Hill Admin
ADMIN_SEED_EMAIL=admin@example.com
ADMIN_SEED_PASSWORD=change_this_password
```

- `JWT_SECRET` — signs and verifies admin session tokens. Use a long random
  value (e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
  and never reuse it across environments.
- `JWT_EXPIRES_IN` — how long an admin login session stays valid (e.g. `8h`, `1d`).
- `ADMIN_SEED_*` — only read by `npm run seed:admin` to create the first admin
  account. Change `ADMIN_SEED_PASSWORD` to something real before running it.

## Admin setup

1. Set `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, and `ADMIN_SEED_PASSWORD` in `.env`.
2. Run:

   ```
   npm run seed:admin
   ```

   This creates one admin account with a bcrypt-hashed password. It's safe to
   run again later — if an admin with that email already exists, it prints an
   informational message and makes no changes (no duplicates, no overwrite).

3. Start the backend (`npm run dev`) and log in:

   ```
   POST /api/admin/auth/login
   { "email": "...", "password": "..." }
   ```

   The response includes a JWT `token`. Send it on every protected admin
   request as a Bearer token:

   ```
   Authorization: Bearer <token>
   ```

   The token expires after `JWT_EXPIRES_IN` — log in again to get a new one.

## Project structure

```
backend/
  src/
    config/
      db.js                     MySQL connection pool + startup connectivity check
    controllers/
      enquiryController.js       Public enquiry submission
      adminAuthController.js     Admin login + current-admin lookup
      adminEnquiryController.js  Admin enquiry list/detail/status-update
      adminDashboardController.js Admin dashboard summary counts
    routes/
      enquiryRoutes.js           POST /api/enquiries (public)
      adminAuthRoutes.js         /api/admin/auth/*
      adminEnquiryRoutes.js      /api/admin/enquiries/* (protected)
      adminDashboardRoutes.js    /api/admin/dashboard/* (protected)
    middleware/
      errorHandler.js            404 + centralized error handler
      adminAuth.js                Verifies the admin JWT on protected routes
    utils/
      validators.js               Public enquiry input validation
      authValidators.js           Admin login input validation
      generateToken.js            Signs admin JWTs
    scripts/
      seedAdmin.js                Creates the first admin account (see above)
    app.js                        Express app: middleware, routes, error handling
    server.js                     Entry point: loads env, verifies DB, starts the server
  database/
    schema.sql                    CREATE TABLE IF NOT EXISTS for all initial tables
  .env.example
  package.json
```

## Public API endpoints

### `GET /api/health`

```json
{
  "success": true,
  "message": "Diamond Hill Resort API is running",
  "timestamp": "2026-09-07T12:00:00.000Z"
}
```

### `POST /api/enquiries`

Request body:

```json
{
  "name": "Guest Name",
  "mobile": "9876543210",
  "email": "guest@example.com",
  "checkIn": "2026-09-20",
  "checkOut": "2026-09-22",
  "guests": 4,
  "interestedIn": "Stay",
  "message": "We would like to visit with family."
}
```

Only `name` and `mobile` are required; everything else is optional. All input is
re-validated server-side regardless of what the frontend already checked.

Success — `201`:

```json
{
  "success": true,
  "message": "Thank you. Your enquiry has been received.",
  "data": { "id": 1 }
}
```

Validation error — `400`:

```json
{ "success": false, "message": "Please provide a valid mobile number." }
```

There is intentionally no public `GET /api/enquiries` — guest enquiry data is
private and only reachable through the admin API below.

## Admin API endpoints

All routes under `/api/admin/**` except `POST /api/admin/auth/login` require
`Authorization: Bearer <token>`. A request with a missing, malformed, invalid,
or expired token — or one belonging to a deleted/deactivated admin — gets `401`.

### `POST /api/admin/auth/login`

```json
{ "email": "admin@example.com", "password": "..." }
```

Success — `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "...",
    "admin": { "id": 1, "name": "...", "email": "...", "role": "admin" }
  }
}
```

Failure — `401`, always the same generic message whether the email doesn't
exist, the password is wrong, or the account is deactivated:

```json
{ "success": false, "message": "Invalid email or password." }
```

### `GET /api/admin/auth/me`

Returns the authenticated admin (never `password_hash`).

### `GET /api/admin/enquiries`

Query params: `page` (default 1), `limit` (default 20, max 100), `status`
(`new` | `contacted` | `confirmed` | `closed`), `search` (matches name, mobile,
or email). Newest first.

```json
{
  "success": true,
  "data": [{ "id": 12, "name": "...", "status": "new", "createdAt": "..." }],
  "pagination": { "page": 1, "limit": 20, "total": 52, "totalPages": 3 }
}
```

### `GET /api/admin/enquiries/:id`

Returns one enquiry, or `404 { "success": false, "message": "Enquiry not found." }`.

### `PATCH /api/admin/enquiries/:id/status`

```json
{ "status": "contacted" }
```

Only `new` | `contacted` | `confirmed` | `closed` are accepted; anything else is
a `400`. Only the `status` column can be changed through this endpoint — no
other fields can be modified this way.

### `GET /api/admin/dashboard/summary`

```json
{
  "success": true,
  "data": {
    "totalEnquiries": 120,
    "newEnquiries": 18,
    "contactedEnquiries": 32,
    "confirmedEnquiries": 25,
    "closedEnquiries": 45,
    "todayEnquiries": 6
  }
}
```

## Database tables

- **enquiries** — live, used by both the public submission API and the admin
  management API above.
- **admin_users** — live, backs admin login. Rows are only ever created by
  `npm run seed:admin`; `password_hash` always stores a bcrypt hash, never
  plain text.
- **stays**, **gallery_images** — schema created now so a later content-
  management phase has tables ready. No API routes exist for them yet.

## Security notes

- Passwords are hashed with bcrypt (12 salt rounds) — never stored or logged
  in plain text.
- Admin sessions are JWTs signed with `JWT_SECRET`, carrying only `adminId`
  and `role` — never the password hash.
- `requireAdminAuth` re-checks the database on every request (not just the
  token) — a deleted or deactivated admin loses access immediately, even with
  an otherwise-valid, unexpired token.
- Login responses never reveal whether a given email exists, whether the
  password was wrong, or whether the account is deactivated — all three cases
  return the identical `401` message.
- All SQL uses parameterized queries (`?` placeholders) — no string
  concatenation, on either the public or admin endpoints.
- CORS is restricted to `FRONTEND_URL` from `.env`, not left open.
- Credentials and secrets only ever come from environment variables, never
  hardcoded, and are never included in any API response or log line.
