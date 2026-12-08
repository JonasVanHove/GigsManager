<div align="center">

<img src="public/favicon.png" alt="GigsManager logo" width="140" />

# 🎵 GigsManager

### The Modern Performance Tracking Platform for Musicians

**Stop spreadsheets. Start managing your gigs professionally.**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-gigsmanager.netlify.app-00C7B7?style=for-the-badge)](https://gigsmanager.netlify.app)

![Next.js](https://img.shields.io/badge/Next.js_14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=flat-square&logo=prisma)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)

</div>

---

## 🎯 What is GigsManager?

**GigsManager** is a production-ready web app built for band managers, solo artists, and musicians who need to track performances, manage setlists, calculate earnings, and coordinate with their band — all in one place.

### Why GigsManager?

✅ **No more spreadsheet chaos** — Track gigs, setlists, payments, and splits in one dashboard  
✅ **Automatic calculations** — Per-musician shares, bonuses, technical fees computed instantly  
✅ **Band collaboration** — Shared gigs, rosters, invites and per-band chat links  
✅ **Stage-ready** — Offline-capable Stage Mode with pinned setlists for venues with no signal  
✅ **Professional email branding** — Custom branded signup/verification emails with your logo  
✅ **Ready to deploy** — Auto-deploys to Netlify on every push, free PostgreSQL via Supabase  
✅ **Mobile-friendly** — PWA with offline support, responsive design, touch-optimized views

---

## ✨ Key Features

<table>
<tr>
<td width="50%">

### 📊 Smart Dashboard
- **Real-time financial overview** with summary cards (gigs, earnings, pending, owed)
- Upcoming/past gig sections with search and bulk editing
- Customizable primary nav tabs, dark mode, collapsible sections
- Export gigs, summaries, and financial reports

</td>
<td width="50%">

### 💰 Automatic Calculations
- **Per-musician split** with adjustable band size
- Manager bonuses (fixed amount or % of performance fee)
- Technical fees, advances, charity/tentative flags
- Full financial reports and per-gig settlement breakdowns

</td>
</tr>
<tr>
<td width="50%">

### 🎤 Gig & Setlist Management
- Full CRUD for gigs: venue, soundcheck, doors, duration, lineup
- **Setlists** with songs, special blocks, attachments and user notes
- **Stage Mode**: fullscreen, wake-lock, offline-pinned performer view
- **Songs library** with tuning, key, tempo, tags and backing tracks

</td>
<td width="50%">

### 👥 Bands & Sharing
- Create bands, invite members via link or QR code, manage roster
- Share gigs with bandmates (view-only or editable per band)
- External band chat links (WhatsApp/Telegram/custom)
- Public share links for gigs and calendar subscriptions (.ics)

</td>
</tr>
<tr>
<td width="50%">

### 📅 Planning & Insights
- **Calendar view** (month/week/agenda) of all performances
- Analytics tab: earnings trends and performance insights
- Investments tracker for gear and equipment
- AI-assisted setlist import (photo/PDF → structured setlist)

</td>
<td width="50%">

### 📱 PWA & Offline
- Installable PWA with manifest and service worker
- **Offline Opslaan**: pin setlists, attachments and audio for venues
- Stage Mode keeps working with zero connectivity
- Background sync for notes

</td>
</tr>
<tr>
<td width="50%">

### 🔐 Auth, API & Admin
- Supabase Auth (email/password) with verified emails
- **Superadmin panel**: user management and API token issuance
- Scoped API tokens (`gm_…`) for external integrations
- OpenAPI spec at `/api/openapi`, health + metrics endpoints

</td>
<td width="50%">

### 🌍 i18n & UX
- **English & Dutch** UI with instant language switching
- Branded transactional emails (verification, reset, welcome)
- Keyboard shortcuts, command-friendly navigation
- Demo mode: try the full app instantly, no signup needed

</td>
</tr>
</table>

---

## 🚀 Quick Start

Get GigsManager running locally in 5 minutes:

```bash
# 1. Clone the repository
git clone https://github.com/JonasVanHove/GigsManager.git
cd GigsManager

# 2. Install dependencies
npm install

# 3. Set up environment variables (see setup guide below)
cp .env.example .env

# 4. Run database migrations
npx prisma migrate dev

# 5. Start development server
npm run dev
```

**Opens at:** [http://localhost:3000](http://localhost:3000)

> 💡 Can't be bothered with setup? Click **Live Demo** on the landing page for an instant sandbox account.

### 📋 Prerequisites

- **Node.js** 22 ([download](https://nodejs.org)) — matches the Netlify build image
- **Supabase account** (free tier) — [sign up](https://supabase.com)
- **Resend account** (optional, for emails) — [sign up](https://resend.com)

---

## 🛠️ Tech Stack

**Built with modern, production-ready technologies:**

### Core Framework
- **[Next.js 14](https://nextjs.org)** — React framework with App Router, API routes, streaming
- **[TypeScript](https://www.typescriptlang.org)** — Type-safe development with full IntelliSense
- **[React 18](https://react.dev)** — Modern hooks, `useTransition`, `useDeferredValue`, lazy-loaded tabs & modals

### Database & ORM
- **[Supabase PostgreSQL](https://supabase.com)** — Managed PostgreSQL with auth, storage (FREE tier)
- **[Prisma 7](https://www.prisma.io)** — Type-safe ORM with migrations, driver adapters, connection pooling
- **PgBouncer** — Connection pooling for serverless environments

### Styling & UI
- **[Tailwind CSS](https://tailwindcss.com)** — Utility-first CSS with custom brand colors
- **Custom SVG icon set** (`src/components/Icons.tsx`) — tree-shakeable, zero icon-font dependency
- **Glassmorphic design** — backdrop blur, gradients, dark-mode aware

### Auth, Email & AI
- **[Supabase Auth](https://supabase.com/auth)** — Email/password with session management
- **[Resend](https://resend.com)** — Branded transactional email (100 emails/day free)
- **[Svix](https://www.svix.com)** — Webhook signature verification
- **[Groq](https://groq.com)** — LLM-backed setlist analysis & gig message drafting
- **Tesseract.js / pdfjs-dist** — Client-side OCR & PDF text extraction for setlist import

### Testing & Quality
- **[Vitest](https://vitest.dev)** — 597 unit tests across financials, setlists, bands, auth
- **[Playwright](https://playwright.dev)** — E2E suite incl. multiplayer two-account flows
- **ESLint + TypeScript strict** — clean `tsc --noEmit` on every build

### Deployment
- **[Netlify](https://www.netlify.com)** — Serverless hosting, auto-deploy on push, edge headers + CSP
- **Service worker** (`public/sw.js`) — runtime caching, offline repertoire, Stage Mode pinning
- **[GitHub Actions](https://github.com/features/actions)** — CI lint/build + database keep-alive cron

---

## ⚙️ Setup Guide

### 1️⃣ Supabase Configuration

<details>
<summary><b>Click to expand setup instructions</b></summary>

#### Create Project
1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Set project name, database password, and region
3. Wait ~2 minutes for provisioning

#### Get Connection Strings
1. **Project Settings** → **Database** → **Connection string**
2. Copy **Transaction pooler** (port `6543`) → `DATABASE_URL`
   - Add `?pgbouncer=true` at the end
3. Copy **Session pooler** (port `5432`) → `DIRECT_URL`

#### Get API Keys
1. **Project Settings** → **API**
2. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Copy **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

#### Update `.env`
```env
DATABASE_URL="postgresql://postgres.xxxxx:password@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxxx:password@aws-0-region.pooler.supabase.com:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

</details>

### 2️⃣ Email Configuration (Optional)

<details>
<summary><b>Click to expand Resend + Webhook setup</b></summary>

GigsManager includes professional branded emails out of the box. Follow [docs/EMAIL_SETUP_GUIDE.md](docs/EMAIL_SETUP_GUIDE.md) for:

- ✅ Resend API key setup (100 free emails/day)
- ✅ Supabase webhook configuration
- ✅ Custom email templates (verification, password reset, welcome)
- ✅ Netlify environment variables

**Quick steps:**
1. Get Resend API key at [resend.com](https://resend.com)
2. Add to `.env`: `RESEND_API_KEY=re_xxxxx`
3. Create 2 Supabase webhooks (see guide)
4. Copy webhook secret to `.env`: `SUPABASE_WEBHOOK_SECRET=whsec_xxxxx`

</details>

### 3️⃣ Database Keep-Alive (Free Tier)

<details>
<summary><b>Click to expand GitHub Actions setup</b></summary>

Supabase free tier pauses databases after 7 days of inactivity. Included GitHub Action prevents this.

**Setup:**
1. GitHub repo → **Settings** → **Secrets and variables** → **Actions**
2. Add secrets:
   - `SUPABASE_URL` = your `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_ANON_KEY` = your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Workflow runs automatically every 4 days

</details>

---

## 🌐 Deploy to Netlify

**Deploy your own instance in 3 clicks:**

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/JonasVanHove/GigsManager)

### Manual Deployment

1. **Connect Repository**
   - Go to [app.netlify.com](https://app.netlify.com)
   - **Add new site** → **Import from Git**
   - Select your forked repo

2. **Configure Environment**
   - **Site settings** → **Environment variables**
   - Add all variables from `.env` (see table below)

3. **Deploy**
   - Netlify auto-deploys on every push to `main`
   - The build runs `prisma migrate deploy` before `next build`, so schema changes ship safely
   - First build takes ~2-4 minutes

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Supabase pooled connection | `postgresql://...6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | Supabase direct connection | `postgresql://...5432/postgres` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | `eyJhbGciOiJIUzI1NiI...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side key | `eyJhbGciOiJIUzI1NiI...` |
| `RESEND_API_KEY` | Email service key (optional) | `re_xxxxxxxxxxxxx` |
| `SUPABASE_WEBHOOK_SECRET` | Webhook secret (optional) | `whsec_xxxxxxxxxxxxx` |
| `NEXT_PUBLIC_APP_URL` | Your deployed URL | `https://gigsmanager.netlify.app` |
| `GROQ_API_KEY` | AI features (optional) | `gsk_...` |

> Full runbook: [DEPLOYMENT.md](DEPLOYMENT.md) · Release flow: [RELEASE_PROCESS.md](RELEASE_PROCESS.md)

---

## 📁 Project Structure

```
GigsManager/
├── src/
│   ├── app/
│   │   ├── api/                # ~50 REST routes (gigs, bands, setlists,
│   │   │                       #   songs, settings, notifications, share-links,
│   │   │                       #   superadmin, webhooks, openapi, …)
│   │   ├── app/                # Dashboard route (auth-gated)
│   │   ├── demo/ join/ share/  # Public entry points
│   │   ├── globals.css         # Tailwind + custom styles
│   │   ├── layout.tsx          # Root layout, providers, pre-hydration scripts
│   │   └── page.tsx            # Marketing landing page
│   ├── components/             # React UI (Dashboard, tabs lazy-loaded,
│   │                           #   modals code-split on demand)
│   ├── hooks/                  # useNotifications, useModalLock, …
│   ├── lib/                    # Business logic: calculations, financials,
│   │   │                       #   setlist utils, offline (IndexedDB), i18n
│   │   └── offline/            # PWA offline persistence layer
│   ├── locales/                # en.json + nl.json translations
│   └── types/                  # Shared TypeScript types
├── prisma/
│   ├── schema.prisma           # Database schema + indexes
│   ├── seed.ts                 # Demo data seeder
│   └── migrations/             # Prisma migrations
├── public/
│   └── sw.js                   # Service worker (offline, caching strategies)
├── docs/                       # Feature guides, audits & setup docs
├── e2e/  test/  scripts/       # Playwright specs, Vitest tests, tooling
├── .github/workflows/          # CI + DB keep-alive
├── netlify.toml                # Build, headers (CSP, caching), redirects
└── package.json                # Dependencies + scripts
```

---

## 🔌 API Overview

The API is a set of Next.js route handlers under `src/app/api/`. Highlights:

| Area | Endpoints |
|------|-----------|
| Gigs | `GET/POST /api/gigs`, `GET/PUT/DELETE /api/gigs/:id`, bulk update, chat, attachments, AI summary/draft |
| Bands | `/api/bands`, members, invites, join, leave, regenerate-invite |
| Repertoire | `/api/songs`, `/api/setlists` (+ parse, AI analyze, export, attachments) |
| User | `/api/settings`, `/api/notes`, `/api/notifications`, `/api/investments` |
| Sharing | `/api/share-links`, `/api/calendar/:token` (iCal feed) |
| Admin | `/api/superadmin/*`, `/api/webhooks`, `/api/health`, `/api/health/metrics` |
| Docs | `/api/openapi` — full OpenAPI 3 spec · `/docs` — Swagger UI |

Auth: `Authorization: Bearer <supabase-jwt>` or a superadmin-issued `gm_…` API token.
Successful `GET` responses carry `Cache-Control: private` + `Vary: Authorization`.

---

## 🧮 Financial Calculations

GigsManager automatically calculates all earnings and splits:

### Calculation Logic

```typescript
// 1. Adjust musician count if manager doesn't perform
const effectiveMusicians = claimPerformanceFee
  ? numberOfMusicians
  : numberOfMusicians - 1;

// 2. Calculate per-musician share
const perMusicianShare = performanceFee / effectiveMusicians;

// 3. Calculate manager bonus
const actualBonus = bonusType === "fixed"
  ? bonusAmount
  : (performanceFee * bonusAmount) / 100;

// 4. Calculate manager earnings
const myEarnings = (claimPerformanceFee ? perMusicianShare : 0)
  + technicalFee
  + actualBonus;

// 5. Calculate amount owed to other musicians
const oweToOthers = claimPerformanceFee
  ? (numberOfMusicians - 1) * perMusicianShare
  : numberOfMusicians * perMusicianShare;
```

### Example Scenarios

**Scenario 1: Manager performs in a 4-piece band**
- Performance Fee: €800 · Musicians: 4 · Claims fee: ✅ · Tech fee: €50 · Bonus: €100

**Results:** Per musician €200 · My earnings €350 · Owe to band €600

**Scenario 2: Manager books but doesn't perform**
- Performance Fee: €800 · Musicians: 4 · Claims fee: ❌ · Tech fee: €50 · Bonus: 10%

**Results:** Per musician €200 · My earnings €130 · Owe to band €800

---

## 📜 Available Scripts

```bash
# Development
npm run dev              # Start dev server (localhost:3000)
npm run build            # Production build
npm run lint             # ESLint check
npm test                 # Vitest unit tests
npm run test:e2e         # Playwright E2E suite

# Database
npm run db:migrate       # Create + run migration (dev)
npm run db:migrate:deploy # Apply migrations (production)
npm run db:migrate:deploy:safe # Netlify-safe variant (retries/wakes paused DB)
npm run db:seed          # Seed demo data
npm run db:studio        # Open Prisma Studio (DB browser)
npm run db:reset         # Reset DB + re-seed

# Versioning & releases
npm run release:auto     # Auto-detect bump via conventional commits
npm run release:auto:dry # Preview next bump without committing/tagging
npm run release:patch    # Bug fixes (1.49.19 → 1.49.20)
npm run release:minor    # New features
npm run release:major    # Breaking changes
npm run smoke            # Post-deploy smoke checks

# API docs
# Swagger UI: http://localhost:3000/docs
# OpenAPI JSON: http://localhost:3000/api/openapi
```

`release:auto` uses Conventional Commit subjects since the latest tag:
- `major` when a commit contains `BREAKING CHANGE` or `!:`
- `minor` when at least one commit starts with `feat:`
- `patch` for all other commits

---

## 🗺️ Project Status

The app is at **v1.49.x** and production-live. Highlights of what's shipped:

- [x] Gig management with automatic financial splits, advances & reports
- [x] Band management: invites, rosters, shared gigs, per-band chat links
- [x] Setlists + songs repertoire, Stage Mode with offline pinning (PWA)
- [x] Calendar, analytics, investments tracking
- [x] Public share links, iCal calendar feeds, external band chat
- [x] AI setlist import & gig message drafting (Groq)
- [x] Superadmin panel + scoped API tokens
- [x] English/Dutch i18n, branded emails, demo mode
- [x] ~50 API routes with caching, validation and OpenAPI docs
- [x] 597 unit tests + Playwright E2E (incl. multiplayer scenarios)

**Looking ahead:** recurring gigs, CSV/PDF report polish, multi-currency, expense tracking.
See [docs/](docs/) for feature deep-dives and historical implementation notes.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Reporting Bugs
- Open an issue with detailed reproduction steps
- Include screenshots, error logs, and environment info

### Suggesting Features
- Check existing issues first to avoid duplicates
- Describe the problem your feature solves
- Provide mockups or examples if possible

### Pull Requests
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style (ESLint + TypeScript strict)
- Write descriptive commit messages ([Conventional Commits](https://www.conventionalcommits.org/))
- Add/adjust Vitest coverage for new logic; Playwright for user flows
- Update documentation (README and/or `docs/`) for new features
- Verify with `npm run build` + `npm test` before submitting

---

## 📄 License

**MIT License** — See [LICENSE](LICENSE) file for details.

```
Copyright (c) 2026 Jonas Van Hove

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

Built with amazing open-source projects:
- [Next.js](https://nextjs.org) — The React Framework
- [Supabase](https://supabase.com) — Open Source Firebase Alternative
- [Prisma](https://www.prisma.io) — Next-generation ORM
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS
- [Resend](https://resend.com) — Email for Developers
- [Groq](https://groq.com) — Fast LLM inference
- [Netlify](https://www.netlify.com) — Deploy modern web projects
- [Vitest](https://vitest.dev) & [Playwright](https://playwright.dev) — Testing

---

## 📞 Support

- **Documentation:** [docs/](docs/) — setup guides, feature notes, audits
- **Deployment:** [DEPLOYMENT.md](DEPLOYMENT.md) · [RELEASE_PROCESS.md](RELEASE_PROCESS.md)
- **Issues:** [GitHub Issues](https://github.com/JonasVanHove/GigsManager/issues)
- **Live Demo:** [gigsmanager.netlify.app](https://gigsmanager.netlify.app)

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

Made with ❤️ by [Jonas Van Hove](https://github.com/JonasVanHove)

[Report Bug](https://github.com/JonasVanHove/GigsManager/issues) · [Request Feature](https://github.com/JonasVanHove/GigsManager/issues) · [Live Demo](https://gigsmanager.netlify.app)

</div>
