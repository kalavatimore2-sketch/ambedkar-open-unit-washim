# Dr. B. R. Ambedkar Open Unit, Washim

Member registration portal and separated, authenticated management portal designed for **GitHub + Vercel + PostgreSQL**.

## Code Map (Where Each Part Lives)

| File / Folder | Responsibility |
| --- | --- |
| `public/index.html` | Public homepage, registration form, thank-you screen, and footer (`/`) |
| `public/app.js` | Public page tab navigation, form validation, and `POST /api/applications` submit handler |
| `public/unit-console-84wsm.html` | Separated, password-gated management portal (`/unit-console-84wsm`) |
| `public/admin.js` | Portal login/logout, multi-tab sync, search/filter, edit modal, delete, and CSV export |
| `public/i18n.js` | Marathi (`mr`), Hindi (`hi`), and English (`en`) translation dictionary and switcher |
| `public/styles.css` | Shared responsive stylesheet (numbered sections 1–7) |
| `api/applications.js` | Public `POST /api/applications` serverless endpoint |
| `api/health.js` | Health & storage mode check (`GET /api/health`) |
| `api/admin/login.js`, `logout.js`, `session.js` | Admin authentication and signed `HttpOnly` cookie session endpoints |
| `api/admin/applications.js` | Protected `GET`, `PATCH`, and `DELETE` endpoints for managing applications |
| `lib/db.js`, `schema.sql` | PostgreSQL (`pg`) storage + automatic `applications` table creation + local JSON fallback |
| `lib/auth.js`, `lib/http.js` | Password hashing/verification (`scrypt` + `timingSafeEqual`), rate limiting, and JSON HTTP helpers |
| `scripts/local-server.js` | Local Node HTTP server mirroring Vercel routing for development & testing |
| `vercel.json` | Vercel config (`public/` static output, `/unit-console-84wsm` rewrite, security headers) |
| `tests/run-tests.js` | Automated end-to-end test suite (`npm test`) |

## Project Structure

- `public/index.html`, `public/app.js` — Public homepage & member registration form (`/`). Contains no admin links, no admin names, and no admin UI.
- `public/unit-console-84wsm.html`, `public/admin.js` — Completely separate Management Portal (`/unit-console-84wsm`) behind a Username + Password login gate. Standard `/admin` returns 404 for security.
- `public/i18n.js` — Full Marathi (`mr`), Hindi (`hi`), and English (`en`) translation switcher across both the main website and the management portal.
- `public/styles.css` — Shared responsive theme stylesheet for mobile (Android/iPhone), tablet, laptop, desktop, and wide monitors.
- `api/applications.js` — Public `POST /api/applications` endpoint that validates and stores new registrations in the database.
- `api/admin/login.js`, `api/admin/logout.js`, `api/admin/session.js`, `api/admin/applications.js` — Authenticated API endpoints using signed `HttpOnly` session cookies.
- `lib/db.js`, `schema.sql` — Database layer supporting PostgreSQL (`pg`) in production and `.data/applications.json` for local development.
- `vercel.json` — Vercel static output (`public/`), clean URLs, custom portal rewrite, and security headers.

## Where Data Is Saved

1. **On Vercel (Production):**
   - Data is saved in a **PostgreSQL** table named `applications` (defined in `schema.sql`).
   - On the first API request, `lib/db.js` automatically runs `CREATE TABLE IF NOT EXISTS applications (...)` so no manual SQL setup is needed.
   - You can view, approve, reject, edit, delete, or export records as CSV from `/unit-console-84wsm`, or inspect the table directly in your Neon / Supabase / Postgres dashboard on Vercel.
2. **Local Development (without Postgres):**
   - When running locally (`npm start`) without `DATABASE_URL` set, registrations are stored locally in `.data/applications.json` (ignored by Git).

## Deploy to GitHub & Vercel (Step-by-Step)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Open Unit registration and separated management portal"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
Note: `.env`, `.data/`, and `node_modules/` are excluded by `.gitignore` and will not be pushed.

### 2. Import into Vercel
1. Go to [Vercel Dashboard](https://vercel.com/new) and click **Add New → Project**.
2. Import your GitHub repository.
3. Keep Framework Preset as **Other** (no custom build command needed — `vercel.json` sets `"outputDirectory": "public"` and deploys `api/` automatically).
4. Click **Deploy**.

### 3. Connect a Database on Vercel (Required for Production Storage)
1. Open your deployed project in Vercel → go to the **Storage** tab.
2. Click **Create Database** → choose **Neon** (Serverless Postgres, free tier available) or **Supabase**.
3. Link it to your project (Vercel automatically adds `DATABASE_URL` / `POSTGRES_URL` to Environment Variables).
4. Go to **Deployments** → click **Redeploy** so the serverless functions pick up the new database environment variable.

### 4. (Optional) Customize Portal Credentials in Vercel
In Vercel Project → **Settings → Environment Variables**, you can set:
- `ADMIN_USERNAME` — your chosen username
- `ADMIN_PASSWORD` — your chosen password
- `AUTH_SECRET` — a long random secret string for session signing

Redeploy after changing environment variables.

## Local Testing

```bash
npm install
npm test
npm start
```
- Public site: `http://localhost:3000/`
- Management portal: `http://localhost:3000/unit-console-84wsm`
