# End-to-end tests

Playwright tests exercise the app in a real browser. The app specs sign in through `/demo`; the multiplayer spec uses separate disposable accounts. Tests create and modify data, so always use an isolated local or staging environment—never production.

## Requirements

- Node.js 22.13 or later and the project dependencies (`npm ci`).
- Playwright browsers: `npx playwright install`.
- A local Supabase stack and PostgreSQL for local runs, or a dedicated non-production Supabase project and database.
- A working demo account for specs that sign in through `/demo`.

The Playwright config loads `.env.test.local`. It is ignored by Git and must contain only disposable test credentials. Start with [`.env.test.example`](../.env.test.example); never copy production secrets into it.

## Configure a local test environment

### Option A: local Supabase helper

1. Install the Supabase CLI and Docker, then start the local Supabase stack from the repository:

   ```bash
   npx supabase start
   ```

2. Run the local setup helper:

   ```bash
   npm run e2e:local-setup
   ```

   It reads the local Supabase connection details, writes `.env.test.local`, applies the Prisma schema to the local database, and creates three local test users. It refuses to use a non-local Supabase URL.

3. Ensure the demo account used by `/demo` is seeded in this local environment. See [`docs/DEMO_ACCOUNT_SEED.md`](../docs/DEMO_ACCOUNT_SEED.md). Never seed against a production database.

### Option B: interactive isolated environment

Run:

```bash
npm run e2e:setup
```

Follow the prompts for a local or isolated non-production Supabase project, database URLs, and three disposable accounts. The helper refuses production-like URLs and writes secrets only to `.env.test.local`.

For CI or remote runs, configure a dedicated isolated environment and set `PLAYWRIGHT_BASE_URL` to its app URL. The remote URL must not be a production site.

## Run tests

```bash
# All configured browsers and device projects
npm run test:e2e

# Chromium only
npm run test:e2e -- --project=chromium

# A focused public-page spec
npm run test:e2e -- e2e/landing-mobile.spec.ts --project=chromium

# The separate two-account multiplayer flow (includes an environment preflight)
npm run test:e2e:multiplayer
```

The config runs Chromium, Firefox, WebKit, Mobile Chrome, and Mobile Safari. Locally it uses up to four workers and reuses an existing server on port 3000; CI uses one worker and starts its own server. Avoid running `next dev` and `next build` concurrently because they share the `.next` directory.

## Coverage

The specs cover:

- Landing-page hydration, responsive navigation, and mobile layouts.
- Dashboard keyboard shortcuts, gig forms, financial calculations, filters, notes, chat, attendance, and bulk payments.
- Band invitations and two-account access isolation.
- Setlist attachments, imports, printing/export, Stage Mode, and Performance Mode.
- Language switching and basic app smoke checks.

Individual specs live beside this guide. Keep this overview aligned with the actual files in `e2e/`; it is not a promise that every external integration is available in every environment.

## Results and troubleshooting

- Playwright writes failure screenshots and other run output under `test-results/`; the HTML report is written under `playwright-report/`.
- If a spec stalls during `/demo`, check that the local Supabase Auth account exists, the configured demo credentials are valid, and the app can reach Supabase and PostgreSQL.
- If an element times out, check the page state and current selector in the spec before increasing a timeout.
- If browser binaries are missing, run `npx playwright install`.
- For multiplayer preflight failures, verify that all three disposable accounts and the isolated-environment flags in `.env.test.local` are set.
