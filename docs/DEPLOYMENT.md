# Production Deployment & Integration Guide

## 1. MongoDB Atlas Setup
1. Create a MongoDB Atlas cluster and database named `sarthak_portfolio`.
2. Create a least-privilege database user (`readWrite` on `sarthak_portfolio` only).
3. Restrict Network Access to your Render outbound IP addresses (or private VPC peering).
4. Copy the SRV connection string into `MONGODB_URI` on Render.
5. Seed initial portfolio collections from a secure environment with `ADMIN_INITIAL_PASSWORD` set:
   ```bash
   npm run seed --prefix server
   ```
   Remove `ADMIN_INITIAL_PASSWORD` from production environment variables after seeding.

---

## 2. Google OAuth 2.0 Configuration (Admin Sign-In)
1. Open Google Cloud Console → **APIs & Services** → **Credentials**.
2. Configure the **OAuth consent screen** (External or Internal) with `email` and `profile` scopes.
3. Create an **OAuth 2.0 Client ID** (Web application):
   - **Authorized JavaScript origins**:
     - Local dev: `http://localhost:5173`
     - Production: `https://<your-vercel-domain>`
   - **Authorized redirect URIs** (if needed for callback configuration):
     - Local dev: `http://localhost:5000/api/v1/auth/google/callback`
     - Production: `https://<your-render-api-domain>/api/v1/auth/google/callback`
4. Set environment variables:
   - Backend (`server/.env` / Render):
     - `GOOGLE_CLIENT_ID=<client-id>`
     - `GOOGLE_CLIENT_SECRET=<client-secret>`
     - `ADMIN_GOOGLE_EMAIL=sarthakbhatnagar2005@gmail.com`
   - Frontend (`client/.env` / Vercel):
     - `VITE_GOOGLE_CLIENT_ID=<client-id>` (never store `GOOGLE_CLIENT_SECRET` in `VITE_*`!).

---

## 3. Cloudinary Media & Resume Storage
1. Create a Cloudinary account and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` into Render environment variables.
2. Images upload to `sarthak-portfolio/images` (PNG, JPEG, WebP up to 5 MB, magic-byte verified).
3. Resume PDFs upload to `sarthak-portfolio/resumes` (`resource_type: 'raw'`, `%PDF-` signature verified, up to 10 MB).

---

## 4. Email Delivery (Resend or SMTP)
- **Resend**: Set `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM` (verified domain sender), and `EMAIL_TO=sarthakbhatnagar2005@gmail.com`.
- **SMTP Fallback**: Leave `EMAIL_PROVIDER_API_KEY` empty and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`.

---

## 5. Backend Hosting (Render)
Use `render.yaml` at the repository root or configure a Web Service:
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/v1/health`
- **Required Env Vars**:
  - `NODE_ENV=production`
  - `CLIENT_URL=https://<your-vercel-domain>`
  - `SERVER_URL=https://<your-render-api-domain>`
  - `JWT_SECRET` (64+ random hex chars)
  - `JWT_REFRESH_SECRET` (64+ different random hex chars)
  - `COOKIE_SAME_SITE=none` (required for cross-domain Vercel ↔ Render cookies)
  - `COOKIE_SECURE=true`

---

## 6. Frontend Hosting (Vercel)
1. Import repository in Vercel with **Root Directory** set to `client`.
2. **Build Command**: `npm run build`
3. **Output Directory**: `dist`
4. **Environment Variables**:
   - `VITE_API_BASE_URL=https://<your-render-api-domain>/api/v1`
   - `VITE_SITE_URL=https://<your-vercel-domain>`
   - `VITE_GOOGLE_CLIENT_ID=<google-oauth-client-id>`
5. `client/vercel.json` handles SPA client-side route rewrites and baseline security headers.

---

## 7. Security Verification Checklist
- [x] Helmet security headers & strict CSP active
- [x] CORS restricted to `CLIENT_URL` allowlist with `credentials: true`
- [x] HttpOnly, Secure (in prod), SameSite cookies for `accessToken` & `refreshToken`
- [x] Double-submit CSRF verification (`XSRF-TOKEN` + `x-csrf-token`) on authenticated mutations
- [x] Recursive NoSQL operator (`$`, `.`) & prototype pollution sanitization
- [x] Script/iframe/XSS sanitization + URL protocol allowlisting (`http://`, `https://`, `/uploads/`)
- [x] bcrypt password hashing (12 rounds) + account lockout after 5 failed logins
- [x] Google OAuth server-side ID token verification (`iss`, `aud`, `exp`, `email_verified`, `ADMIN_GOOGLE_EMAIL` allowlist)
- [x] Session tracking (`adminSessions`) with individual revocation & `auditLogs`
- [x] Magic-byte file validation on all image and PDF uploads
- [x] Rate limiting on `/api/v1`, `/auth/login`, `/auth/google`, and `/contact`
- [x] Zero secrets stored in `VITE_*` variables or committed to source control

