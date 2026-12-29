<div align="center">

<img src="public/favicon.png" alt="GigsManager logo" width="112" />

# GigsManager

### Gig, band, setlist, and payment management for working musicians

Track performances, calculate earnings, coordinate bands, and take setlists on stage.

[![Live demo](https://img.shields.io/badge/Live_demo-gigsmanager.netlify.app-00C7B7?style=for-the-badge)](https://gigsmanager.netlify.app)
[![Latest release](https://img.shields.io/github/v/release/JonasVanHove/GigsManager?label=release)](https://github.com/JonasVanHove/GigsManager/releases)

![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)

</div>

---

## What is GigsManager?

GigsManager is a web app for solo musicians, band leaders, and managers. It keeps gig details, financial splits, band coordination, repertoire, and setlists together so you can spend less time maintaining spreadsheets.

### Features

- **Gigs and finances** — track bookings, fees, expenses, advances, payments, musician shares, manager bonuses, and settlements.
- **Dashboard and reports** — search and filter performances, view financial summaries, export data, and explore analytics.
- **Bands and collaboration** — manage rosters, invite members, share gigs with access controls, and keep band conversations linked to performances.
- **Songs and setlists** — maintain a repertoire, build and print setlists, import setlists, and attach charts or other files.
- **Stage Mode** — use a focused, touch-friendly setlist view with keyboard and gesture navigation; pin supported content for offline use.
- **Planning** — calendar views, public gig links, iCalendar feeds, and equipment investment tracking.
- **Installable PWA** — responsive interface, service-worker caching, and selected offline workflows.
- **Optional AI and email** — AI-assisted imports and gig tools use Groq; transactional email uses Resend and a signed Supabase webhook.
- **English and Dutch** — switch the interface language in the app.

## Try the app

Open the [live demo](https://gigsmanager.netlify.app) to explore the app. The demo uses a shared account; changes made there may be visible to other visitors. Do not enter private or real financial information.

## Local development

### Requirements

- Node.js **22.13 or later** and npm (the CI and hosting configuration use the 22.x line).
- A Supabase project with PostgreSQL and Supabase Auth.
- A local `.env` file. Start from [`.env.example`](.env.example); do not commit real credentials.

### Setup

```bash
git clone https://github.com/JonasVanHove/GigsManager.git
cd GigsManager
```

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux, use `cp .env.example .env`. Edit `.env` and set at least the database and Supabase values before installing.

```bash
npm ci
npm run db:migrate
npm run dev
```

Open <http://localhost:3000>. `npm ci` runs Prisma client generation as part of installation, so `DIRECT_URL` must exist in the environment (the example file includes a placeholder). The app uses `DATABASE_URL` for runtime database access and Prisma CLI commands use `DIRECT_URL`.

To seed the shared demo data, review the safety notes and options in [`docs/DEMO_ACCOUNT_SEED.md`](docs/DEMO_ACCOUNT_SEED.md) before running a seeder.

### Environment variables

Use [`.env.example`](.env.example) as the complete template and [`src/lib/env.ts`](src/lib/env.ts) as the source of truth for runtime validation.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection used by the app; use a pooled connection for serverless hosting. |
| `DIRECT_URL` | PostgreSQL connection used by Prisma CLI and migrations. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase key; it is exposed to the browser. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase admin key. Never expose it with a `NEXT_PUBLIC_` prefix. Required in production. |
| `NEXT_PUBLIC_APP_URL` | Canonical deployed origin for generated links. Required in production; do not add a trailing slash. |
| `GROQ_API_KEY` | Optional AI features. |
| `RESEND_API_KEY`, `SUPABASE_WEBHOOK_SECRET` | Optional transactional email and webhook verification. |
| `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD`, `NEXT_PUBLIC_DEMO_ENABLED` | Optional public demo-login configuration. The demo account is shared. |

Never use production credentials or personal data in local or E2E test environments. See [`DEPLOYMENT.md`](DEPLOYMENT.md) for hosting configuration and secret handling.

## Common commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create the production build. |
| `npm start` | Serve a production build locally. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Run the TypeScript check used in CI. |
| `npm test` | Run the Vitest unit-test suite. |
| `npm run test:e2e -- --project=chromium` | Run Playwright tests in Chromium. |
| `npm run test:e2e:multiplayer` | Run the two-account multiplayer E2E flow after its safety preflight. |
| `npm run db:migrate` | Create/apply development migrations. |
| `npm run db:migrate:deploy` | Apply committed migrations without creating new ones. |
| `npm run db:studio` | Open Prisma Studio. |
| `npm run docs:openapi` | Fetch the OpenAPI JSON from the running app. |

The full E2E setup and safety requirements are documented in [`e2e/README.md`](e2e/README.md).

## Architecture

- **Web app:** Next.js 14 App Router and React 18 in `src/app` and `src/components`.
- **API:** Next.js route handlers in `src/app/api`, with authentication on protected endpoints; the OpenAPI document is served at `/api/openapi` and Swagger UI at `/docs`.
- **Auth and database:** Supabase Auth provides user sessions; PostgreSQL stores app data through Prisma. Server-side helpers enforce user and band access.
- **Offline and installability:** the PWA manifest and service worker live in `public`; offline pinning and local persistence are implemented under `src/lib/offline`.
- **Database:** Prisma schema and committed migrations are in `prisma`.

See the [user guide](docs/USER_GUIDE.md), [codebase guide](docs/CODEBASE_GUIDE.md), [data model guide](docs/DATA_MODEL.md), [documentation index](docs/README.md), and [architecture overview](docs/ARCHITECTURE.md) for more detail. Repository-specific coding-agent instructions are in [`AGENTS.md`](AGENTS.md).

## Deployment and releases

- **Deployment:** follow [`DEPLOYMENT.md`](DEPLOYMENT.md) for Supabase, environment variables, migrations, Vercel, and Netlify.
- **Release process:** follow [`RELEASE_PROCESS.md`](RELEASE_PROCESS.md). The release scripts create a version commit/tag and their npm lifecycle hooks push automatically; read the release guide before invoking them.
- **API reference:** run the app and open <http://localhost:3000/docs>.

## Contributing

1. Create a branch for your change.
2. Keep changes focused and follow existing TypeScript/React patterns.
3. Add or update tests for behavior changes.
4. Update the relevant guide when a command, configuration, or user-facing workflow changes.
5. Before opening a pull request, run:

   ```bash
   npm run lint
   npx tsc --noEmit
   npm test
   npm run build
   ```

Playwright tests that mutate data must use the isolated test environment described in [`e2e/README.md`](e2e/README.md). Never run them against production.

## License

GigsManager is released under the [MIT License](LICENSE).
