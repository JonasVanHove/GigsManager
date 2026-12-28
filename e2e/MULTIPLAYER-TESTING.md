# Multiplayer and invite test runs

## Local deterministic suite

Run the API, authorization, membership, share, cache, redirect-contract, and
offline-isolation tests without Docker, Supabase, Resend, or network access:

```powershell
npm run test:multiplayer-suite
```

The route tests replace Auth, Prisma, and cache dependencies with Vitest mocks.
The offline test uses an in-memory IndexedDB adapter. No test points at a real
Supabase instance.

## Browser and real A/B/C run

The browser specs require a running **dedicated test Supabase project** and its
database. Do not point mutation-enabled E2E tests at production: the multiplayer
spec creates bands and gigs and leaves the generated records in that database.

Configure `.env.test.local` (or set these variables in the PowerShell process
before starting Playwright) with:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the test
  project.
- `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` / `DIRECT_URL` for the same
  test project.
- `NEXT_PUBLIC_DEMO_EMAIL` / `NEXT_PUBLIC_DEMO_PASSWORD` for an existing demo
  test user in that project.
- `E2E_ACCOUNT_A_EMAIL` / `E2E_ACCOUNT_A_PASSWORD`,
  `E2E_ACCOUNT_B_EMAIL` / `E2E_ACCOUNT_B_PASSWORD`, and
  `E2E_ACCOUNT_C_EMAIL` / `E2E_ACCOUNT_C_PASSWORD` for three existing,
  confirmed test users.
- `E2E_ALLOW_MUTATIONS=1` and `E2E_ISOLATED_DATABASE=1` to explicitly enable
  the mutating A/B/C test. These flags are an opt-in only; they do not isolate
  the database themselves.

Apply the Prisma migrations to that test database first. In Supabase Auth,
allow the browser origin (normally `http://localhost:3000`) and the `/join`
redirect used by invite signup. The Playwright config loads `.env.test.local`
with dotenv's default `override: false`: environment variables already present
in the PowerShell process take precedence over values in the file and are
inherited by the Next.js dev server.

Run only the browser invite and multiplayer specs in Chromium:

```powershell
npx playwright test e2e/band-invite-flow.spec.ts e2e/multiplayer-two-account.spec.ts --project=chromium
```

Resend is not required for the local Vitest suite. The email-invite route
returns a fallback link when delivery fails; actual invite-email delivery after
deployment requires `RESEND_API_KEY` and a verified sender.
