# Documentation index

Use the guides below as the entry point to GigsManager documentation. For current behavior and configuration, prefer the application source, `package.json`, and the root-level operational guides over older implementation reports.

## Start here

- [User guide](USER_GUIDE.md) — common workflows in the dashboard, bands, repertoire, and Stage Mode.
- [Architecture overview](ARCHITECTURE.md) — major application layers, authentication, data, and offline behavior.
- [Codebase guide](CODEBASE_GUIDE.md) — source map, reusable domain modules, testing, and change recipes for contributors and agents.
- [Data model guide](DATA_MODEL.md) — core persistence relationships, financial invariants, and schema caveats.
- [Agent instructions](../AGENTS.md) — repository-specific workflow and safety notes for coding agents.
- [Deployment runbook](../DEPLOYMENT.md) — production setup for Supabase, Vercel, and Netlify.
- [Release process](../RELEASE_PROCESS.md) — checks and side effects of the version/release scripts.
- [E2E test guide](../e2e/README.md) — isolated Playwright setup, commands, and safety requirements.
- [Environment template](../.env.example) — names and examples for application environment variables.

## Setup and operations

- [Demo account and database seeder](DEMO_ACCOUNT_SEED.md)
- [Email and Supabase webhook setup](EMAIL_SETUP_GUIDE.md)
- [Development, staging, and production strategy](ENVIRONMENT_STRATEGY.md)
- [Two-account multiplayer E2E setup](E2E_MULTIPLAYER_SETUP.md)
- [Database deployment notes](../DEPLOYMENT.md)
- [API reference](http://localhost:3000/docs) while the app is running; the JSON specification is at `/api/openapi`.

## Feature and engineering references

These explain specific implementation areas. Check the current source before relying on details that may vary by release.

- [Avatar storage setup](AVATAR_SETUP.md)
- [Songs and attachment storage](SONGS_STORAGE_SETUP.md)
- [Animation system](ANIMATION_GUIDE.md)
- [Mobile features](MOBILE_FEATURES.md)
- [Haptic patterns](HAPTIC_PATTERNS.md)
- [Performance and caching](PERFORMANCE_OPTIMIZATION.md)
- [Multiplayer audit notes](MULTIPLAYER_AUDIT.md)

## Historical implementation notes

The following documents capture plans, investigation results, or implementation status at a point in time. They are retained for context, not as current setup instructions or a list of unfinished work. For the current implementation, consult the user guide, architecture overview, API reference, and source code.

- Concert Mode: [database integration](CONCERT_MODE_DATABASE_INTEGRATION.md), [deployment checklist](CONCERT_MODE_DEPLOYMENT_CHECKLIST.md), [file manifest](CONCERT_MODE_FILES_MANIFEST.md), [implementation guide](CONCERT_MODE_IMPLEMENTATION.md), [quick start](CONCERT_MODE_QUICK_START.md), [summary](CONCERT_MODE_SUMMARY.md)
- [Database integration report](DATABASE_INTEGRATION_REPORT.md)
- [Direct wins implementation report](DIRECTE_WINS_IMPLEMENTATION.md)
- [Production-safe API implementation guide](IMPLEMENTATION_GUIDE.md)
- [Interactive animations guide (v1.12.1)](INTERACTIVE_ANIMATIONS_GUIDE.md)
- [Manual test scenarios (v1.12.0)](MANUAL_TEST_SCENARIOS.md)
- [Mobile optimization report (v1.11.0)](MOBILE_OPTIMIZATION_v1.11.0.md)
- [Prisma 7 migration plan](PRISMA_7_MIGRATION_PLAN.md)
- [Production deployment checklist (v1.12.0)](PRODUCTION_DEPLOYMENT_CHECKLIST.md)
- Root-cause investigations: [API 500 analysis](ROOT_CAUSE_ANALYSIS.md) and [fix summary](SUMMARY_ROOT_CAUSE_AND_FIXES.md)

## Keeping documentation current

- Update this index when adding or moving a guide.
- Keep commands and environment-variable names aligned with `package.json`, `.env.example`, and `src/lib/env.ts`.
- Treat historical reports as historical; move durable instructions into a current guide instead of editing old session notes into a new status report.
