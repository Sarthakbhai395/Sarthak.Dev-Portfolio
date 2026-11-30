# Business Requirements Document (BRD) — Version 2.0

## 1. Project Identity
- **Owner**: Sarthak Bhatnagar
- **Headline**: `Full Stack Developer | MERN & MEAN`
- **Experience**: Approximately 2 years of hands-on professional experience
- **Public Contact Email**: `sarthakbhatnagar2005@gmail.com`
- **GitHub**: `https://github.com/Sarthakbhai395`
- **LinkedIn**: `https://www.linkedin.com/in/sarthak-bhatnagar-801a02343/`
- **Database**: MongoDB (`sarthak_portfolio`)
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js (`/api/v1`)

## 2. Verified Employment History
| Organization | Employment Period | Editable via CMS |
|---|---|---|
| 9Pages Tech Solutions Pvt. Ltd. | January 2024 – January 2025 | Yes (`/admin/experience`) |
| Dream Flute Production Pvt. Ltd. | March 2025 – November 2026 | Yes (`/admin/experience`) |

## 3. Featured Projects
1. **Learn to Earn Labs** — `https://learntoearnlabs.com/`
2. **Khushburat** — `https://khushburat.com/`
3. **WishStone** — `https://www.wishstone.in/`

Additional projects (e.g., LMS platform, YBEX, real estate applications, business websites) are supported dynamically via the Admin CMS without fabricating unverified metadata.

## 4. Visual Identity & Design Tokens
- Primary background: `#0B0D0E`
- Secondary background: `#141719`
- Card surface: `#191D20`
- Primary ink: `#F5F5F0`
- Secondary ink: `#A1A6A6`
- Electric lime accent: `#D5F45B`
- Border hairline: `#292F31`
- Typography: `Sora`, `Inter`, `JetBrains Mono` (self-hosted via `@fontsource`)

## 5. Core Modules & Advanced Features
- **Public Routes**: `/` (Home), `/about`, `/projects`, `/projects/:slug`, `/experience`, `/resume`, `/contact`
- **Interactive Features**:
  - `Ctrl+K` Command Palette (`CommandPalette.jsx`)
  - `Ctrl+\`` Safe Interactive Developer Terminal (`DeveloperTerminal.jsx`)
  - GSAP scroll reveal animations + Framer Motion route transitions
  - Desktop custom cursor (`pointer: fine` devices only) + top scroll progress bar
  - Interactive project gallery lightbox (`ImageLightbox.jsx`)
  - Lazy-loaded Three.js / React Three Fiber 3D hero motif with SVG fallback
  - Full `prefers-reduced-motion` toggle and OS media query compliance
  - Admin-managed hero creative portrait frame with explicit temporary placeholder when unset

## 6. Dual Admin Authentication (`/admin`)
- **Method A**: Email & Password (`POST /api/v1/auth/login`) with bcrypt hashing, per-account lockout, and rate limiting.
- **Method B**: Google OAuth (`POST /api/v1/auth/google`) using Google Identity Services (`@react-oauth/google` + `google-auth-library`) with server-side ID token verification, `email_verified` enforcement, `ADMIN_GOOGLE_EMAIL` allowlist verification, and existing-admin validation.
- **Session & Audit Controls**: HTTP-only cookies, double-submit CSRF tokens, `adminSessions` tracking with individual session revocation, and `auditLogs` visibility in `/admin/security`.

## 7. Implementation Note on React Runtime Version
`client/package.json` uses React `18.3.1` with Vite `5.4.x`, `@react-three/fiber` `8.17.x`, and `react-helmet-async` `2.0.5` so every peer dependency resolves cleanly without `--legacy-peer-deps` workarounds or Vite/Rollup incompatibilities.

