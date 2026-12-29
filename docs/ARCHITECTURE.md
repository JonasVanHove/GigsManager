# Architecture overview

This is a short map for contributors. It describes the current code organization; the source remains authoritative when implementation details change.

## Application layers

| Area | Location | Responsibility |
| --- | --- | --- |
| Routes and pages | `src/app` | Next.js App Router pages and API route handlers. `/` is the marketing page; `/app` is the authenticated dashboard. |
| UI | `src/components` | Dashboard, tabs, dialogs, landing page, and shared interface components. Large tabs and dialogs are lazy-loaded by the dashboard. |
| Shared behavior | `src/lib`, `src/hooks` | Financial calculations, authentication helpers, validation, offline storage, keyboard/gesture helpers, and reusable hooks. |
| Translations | `src/locales/en.json`, `src/locales/nl.json` | English and Dutch application strings. |
| Database | `prisma/schema.prisma`, `prisma/migrations` | PostgreSQL data model and versioned schema migrations. |
| Static/PWA assets | `public` | Favicon, manifest, and service worker. |
| Tests | `test`, `e2e` | Vitest unit/integration tests and Playwright browser tests. |

## Request and data flow

1. The browser signs in through Supabase Auth. The shared auth provider exposes the current session and access token to client features.
2. The client calls Next.js route handlers under `src/app/api`. Protected handlers validate the supplied bearer token or supported API token and enforce the relevant user/band access rules.
3. API handlers read and write PostgreSQL through Prisma. Runtime connections use `DATABASE_URL`; Prisma CLI operations use `DIRECT_URL` from `prisma.config.ts`.
4. Supabase Storage is used for uploaded media and attachments. Public links and calendar feeds are exposed by dedicated routes with their own access rules.
5. Optional integrations are feature-gated: Groq powers AI features, while Resend and a signed Supabase webhook deliver transactional email.

Do not bypass route-level ownership and membership checks when adding a new API endpoint. Reuse the existing auth/data-access helpers and add tests for both allowed and denied access.

## Offline and Stage Mode

The service worker is `public/sw.js`. Offline setlists are explicitly pinned through the offline helpers in `src/lib/offline`, which persist setlist data in browser storage and ask the service worker to cache relevant attachment URLs. This is a selected offline workflow, not a guarantee that every dashboard operation works without a connection.

Stage Mode is a dashboard feature for performances with a linked setlist. Its controls support touch devices and keyboard navigation. Keep interactive targets accessible and test offline-sensitive changes using the Stage Mode and PWA test suites.

## API documentation

When the application is running:

- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/api/openapi`

Update the generated API specification or its source whenever route contracts change.

## Database changes

For local development, create and apply a migration with `npm run db:migrate`. Commit the generated migration with the schema change. Production uses `npm run db:migrate:deploy` (or the retrying `npm run db:migrate:deploy:safe` in the Netlify build); these apply committed migrations and do not create migrations interactively.

Never use `prisma db push` against production. The local E2E setup uses it only for its disposable isolated test database.

## Quality checks

CI runs lint, TypeScript checking, Vitest, and a production build on Node.js 22. Start with the narrow test for a change, then run `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` before merging when appropriate.
