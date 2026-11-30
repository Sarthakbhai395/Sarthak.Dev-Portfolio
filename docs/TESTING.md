# Testing & Quality Assurance Documentation

## 1. Test Stack
- **Backend Integration & Security**: Vitest + Supertest against isolated MongoDB test database (`sarthak_portfolio_test`)
- **Frontend Component & UI**: Vitest + React Testing Library + jsdom
- **End-to-End Browser Verification**: Playwright in headless Google Chrome against live Express API + MongoDB + Vite client
- **Static Analysis & Production Build**: ESLint (`eslint src`) + Vite production bundle (`vite build`)

---

## 2. Executed Verification Results

### Backend Integration & Security Suite (`npm run test --prefix server`)
- **Status**: Passed (`1 file, 11/11 tests`, duration `10.79s`)
- **Covered Areas**:
  - Health endpoint and seeded public endpoints (`/settings`, `/projects`, `/experience`, `/skills`, `/services`, `/seo/home`)
  - Project category filtering, search queries, and `/projects/:slug` case study retrieval
  - Dynamic `/sitemap.xml` and `/robots.txt` generation
  - Resume PDF download endpoint (`GET /api/v1/resume/download`, `application/pdf`)
  - Contact submission XSS script stripping and honeypot spam rejection
  - Unauthenticated access blocking across all `/api/v1/admin/*` endpoints and invalid JWT rejection
  - NoSQL operator injection rejection (`$gt`, `$ne`) on login
  - Double-submit CSRF enforcement on authenticated mutations
  - Authenticated admin CRUD (projects create/publish/soft-delete/restore, testimonials, messages status/notes, magic-byte file upload validation, dashboard metrics)
  - Invalid ObjectId handling (`400`) and login rate limiting (`429`)
  - Google OAuth token verification (`OAuth2Client.verifyIdToken` mocked via Vitest spy): unauthorized Google account rejected (`403`), unverified email rejected (`401`), allowlisted admin accepted (`200`), and session revocation immediately invalidates active session (`401`)

### Frontend Lint, Component Tests & Production Build
- `npm run lint --prefix client`: Passed (`0 errors, 0 warnings`)
- `npm run test --prefix client`: Passed (`2 files, 8/8 tests`, duration `12.74s`)
  - `PublicPortfolio.test.jsx` (5 tests): navigation & `Ctrl+K` Command Palette, `Ctrl+\`` Developer Terminal `whoami`, project category filtering, case study route rendering, contact Zod validation & submission
  - `AdminCms.test.jsx` (3 tests): `/admin` unauthenticated redirect to `/admin/login`, admin login & live dashboard metrics, resume PDF management view
- `npm run build --prefix client`: Passed (`✓ built in 17.35s`)

### End-to-End Browser Suite (`npx playwright test`)
- **Status**: Passed (`2/2 tests` in headless Chrome, total `26.3s`)
- **Covered Journeys**:
  - **Visitor Journey (`7.5s`)**: Home page sections (`Full Stack Developer | MERN & MEAN`, `Learn to Earn Labs`, `Khushburat`, `WishStone`, `9Pages Tech Solutions Pvt. Ltd.`, `Dream Flute Production Pvt. Ltd.`), `Ctrl+K` Command Palette, `Ctrl+\`` Developer Terminal, `/projects` category filter & search, `/projects/learntoearn-labs` case study & live link, `/resume` & PDF download HTTP 200, `/contact` form submission, and mobile viewport (`375x812`) zero-horizontal-overflow check with zero page errors.
  - **Admin CMS Journey (`2.7s`)**: `/admin` redirect to `/admin/login`, admin login, project creation/publish/delete, contact message review/cleanup, resume PDF replacement & restore, and logout.

---

## 3. Running Tests Locally
```bash
npm run test:server
npm run lint
npm run test:client
npm run build
npm run test:e2e
```

