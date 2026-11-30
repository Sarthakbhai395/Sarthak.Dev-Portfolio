# API Documentation (`/api/v1`)

Base URL: `/api/v1`

All responses follow a consistent JSON envelope:
```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {}
}
```
Errors return `{ "success": false, "message": "...", "errors": [...] }` with standard HTTP status codes (`400`, `401`, `403`, `404`, `409`, `423`, `429`, `500`).

---

## 1. Authentication Endpoints (`/api/v1/auth`)

| Method | Endpoint | Auth | CSRF | Description |
|---|---|---|---|---|
| `GET` | `/auth/csrf` | Public | No | Issues `XSRF-TOKEN` cookie and returns `{ csrfToken }`. |
| `POST` | `/auth/login` | Public | No | Rate-limited (10/15min) email/password login. Sets `accessToken` + `refreshToken` HttpOnly cookies. |
| `POST` | `/auth/google` | Public | No | Rate-limited Google ID token verification (`credential`). Checks `email_verified` & `ADMIN_GOOGLE_EMAIL` allowlist. |
| `POST` | `/auth/refresh` | Refresh cookie | Yes | Rotates access/refresh JWTs if session in `adminSessions` is unrevoked. |
| `POST` | `/auth/logout` | Cookie | Yes | Revokes session and clears auth cookies. |
| `GET` | `/auth/me` | Admin | No | Returns authenticated admin user and active `sessionId`. |

---

## 2. Public Endpoints (`/api/v1`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check (`{ status: 'ok', timestamp }`). |
| `GET` | `/projects` | Paginated published projects. Query params: `page`, `limit`, `category`, `featured`, `search`. |
| `GET` | `/projects/:slug` | Published case study by `slug`; logs a `project_visit` event. |
| `GET` | `/experience` | Published work experience entries ordered by `displayOrder`. |
| `GET` | `/skills` | Published technical skills ordered by `displayOrder`. |
| `GET` | `/services` | Published professional services ordered by `displayOrder`. |
| `GET` | `/testimonials` | Published testimonials ordered by `featured` and `displayOrder`. |
| `GET` | `/settings` | Public website settings (availability, bio, process steps, social links, resume metadata). |
| `GET` | `/seo/:pageKey` | SEO metadata for `home`, `about`, `projects`, `experience`, `resume`, or `contact`. |
| `POST` | `/contact` | Rate-limited (6/15min) Zod-validated inquiry submission with honeypot + timing anti-spam check and email notification. |
| `POST` | `/analytics/events` | Records safe public analytics events (`project_visit`, `resume_download`, `page_view`). |
| `GET` | `/resume` & `/resume/download` | Streams/redirects active resume PDF and logs `resume_download`. |

Root Discovery Endpoints:
- `GET /sitemap.xml` — Dynamic XML sitemap including all published `/projects/:slug` routes.
- `GET /robots.txt` — Crawler rules disallowing `/admin` and `/api/`.

---

## 3. Protected Admin Endpoints (`/api/v1/admin`)
All endpoints below require `authenticate` (`accessToken` cookie + unrevoked `AdminSession`), `requireAdmin` (`role === 'admin'`), and `verifyCsrf` (`x-csrf-token` header matching `XSRF-TOKEN` cookie on mutating requests).

| Resource | Endpoints |
|---|---|
| **Dashboard** | `GET /admin/dashboard` |
| **Projects** | `GET /admin/projects`, `GET /admin/projects/:id`, `POST /admin/projects`, `PUT / PATCH /admin/projects/:id`, `DELETE /admin/projects/:id`, `PATCH /admin/projects/:id/restore` |
| **Experience** | `GET /admin/experience`, `POST /admin/experience`, `PUT / PATCH /admin/experience/:id`, `DELETE /admin/experience/:id` |
| **Skills** | `GET /admin/skills`, `POST /admin/skills`, `PUT / PATCH /admin/skills/:id`, `DELETE /admin/skills/:id` |
| **Services** | `GET /admin/services`, `POST /admin/services`, `PUT / PATCH /admin/services/:id`, `DELETE /admin/services/:id` |
| **Testimonials** | `GET /admin/testimonials`, `POST /admin/testimonials`, `PUT / PATCH /admin/testimonials/:id`, `DELETE /admin/testimonials/:id` |
| **Messages** | `GET /admin/messages`, `PATCH /admin/messages/:id`, `DELETE /admin/messages/:id` |
| **Settings & SEO** | `GET /admin/settings`, `PUT /admin/settings`, `GET /admin/seo`, `PUT /admin/seo/:pageKey` |
| **Media & Resume** | `GET /admin/media`, `POST /admin/media/upload` (multipart PNG/JPEG/WebP <= 5MB), `DELETE /admin/media/:id`, `POST /admin/resume` & `/admin/resume/upload` (multipart PDF <= 10MB) |
| **Profile & Security** | `PUT /admin/profile`, `PUT /admin/security/password`, `GET /admin/sessions`, `DELETE /admin/sessions/:id`, `GET /admin/audit-logs` |

