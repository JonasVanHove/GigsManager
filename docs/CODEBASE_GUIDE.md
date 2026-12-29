# Codebase guide for contributors and agents

Use this guide to find the implementation behind a feature and choose the right place for a change. It complements [`ARCHITECTURE.md`](ARCHITECTURE.md); the source and tests remain authoritative.

## Start here

| If you need to… | Start with… |
| --- | --- |
| Find page and API entry points | `src/app` |
| Find dashboard navigation, shared state, or tab composition | `src/components/Dashboard.tsx` |
| Change gig financial math | `src/lib/calculations.ts`, `src/lib/financials.ts`, and `test/gig-financials.test.ts` |
| Change dashboard aggregates | `src/lib/dashboard-financials.ts` and `test/dashboard-financials.test.ts` |
| Change access to bands or shared gigs | `src/lib/api-auth.ts`, `src/lib/band-access.ts`, `src/lib/band-sharing.ts`, and the corresponding band tests |
| Change setlist import, ordering, or stage flow | `src/lib/setlist-*`, `src/lib/stage-mode.ts`, and the related tests under `test/` and `e2e/` |
| Change offline pinning or caching | `src/lib/offline`, `src/lib/pwa.ts`, and `public/sw.js` |
| Change translations | `src/locales/en.json`, `src/locales/nl.json`; landing copy also uses `src/lib/landing-i18n.ts` |
| Change a database model | `prisma/schema.prisma`, then a migration under `prisma/migrations` |
| Understand model ownership and relationships | [`DATA_MODEL.md`](DATA_MODEL.md) and `prisma/schema.prisma` |
| Find the API contract | Run the app and open `/docs` or `/api/openapi` |

## Repository map

```text
src/
  app/                 App Router pages and API route handlers
  components/          Dashboard, feature tabs, dialogs, and shared UI
  hooks/               Reusable React hooks
  lib/                 Domain logic, integrations, auth, persistence, utilities
    offline/           IndexedDB-backed offline setlist storage
  locales/             English and Dutch application strings
  types/               Shared application types
prisma/
  schema.prisma        PostgreSQL data model
  migrations/          Ordered schema migrations
public/
  sw.js                Service worker and cache behavior
test/                  Vitest unit and integration tests
e2e/                   Playwright browser tests
scripts/               Database, demo, version, and maintenance tooling
```

### Pages and public entry points

- `src/app/page.tsx` — marketing landing page.
- `src/app/app/page.tsx` — authenticated dashboard shell.
- `src/app/demo/page.tsx` — shared demo sign-in and redirect.
- `src/app/join/page.tsx` — band invitation/join flow.
- `src/app/share/[token]/page.tsx` — public shared gig view.
- `src/app/notes/page.tsx` — notes route.
- `src/app/docs/page.tsx` — Swagger UI for the generated OpenAPI document.

The route list may change. For exact paths and verbs, use the generated API specification rather than maintaining a second endpoint contract by hand.

## API route groups

All handlers are under `src/app/api`. The main domains are:

| Route group | Responsibility |
| --- | --- |
| `gigs` | Gig CRUD, bulk changes, financial and AI helpers, chat, attachments, and band-member data |
| `bands`, `band-members` | Band records, rosters, invitations, membership, and shared gig access |
| `songs`, `setlists`, `setlist-items`, `attachments` | Repertoire, setlist import/export, notes, and uploaded files |
| `settings`, `notes`, `notifications`, `investments` | User preferences and personal app data |
| `share-links`, `calendar` | Public share access and iCalendar feeds |
| `superadmin` | Restricted administration and API token management |
| `health` (`/api/health`, `/api/health/metrics`), `openapi`, `auth-webhook`, `webhooks` | Operations, API description, and signed integrations |

`src/lib/openapi.ts` supplies the OpenAPI definition; `/api/openapi` adds the current app version and `/docs` renders it.

### Authentication and authorization

- `src/components/AuthProvider.tsx` owns the browser Supabase session and access-token lifecycle.
- `src/lib/api-auth.ts` exports `requireAuthUser` for protected route handlers. It validates Supabase JWTs and recognizes supported `gm_…` API tokens.
- `src/lib/band-access.ts` and `src/lib/band-sharing.ts` implement additional ownership, membership, visibility, and edit-permission rules.
- `src/lib/supabase-admin.ts` is server-side only. Do not import it, or server environment modules, into a client component.

Some older route handlers implement authentication locally. When changing one, inspect its callers, authorization tests, and sibling routes; do not assume every route follows the same pattern. Do not treat successful authentication as permission to access an arbitrary gig, band, attachment, or share link. Add tests for both allowed and denied access when changing authorization.

## Important domain modules

| Module | Responsibility |
| --- | --- |
| `src/lib/calculations.ts` | Per-gig manager earnings, bonuses, advances, and amounts owed |
| `src/lib/financials.ts` | Gig expenses, net profit, and payout distribution across members |
| `src/lib/dashboard-financials.ts` | Totals and pending-payment aggregation for the dashboard |
| `src/lib/gig-filters.ts` | Shared gig filtering logic |
| `src/lib/api-tokens.ts` | API-token recognition and account resolution |
| `src/lib/band-access.ts`, `band-sharing.ts`, `band-roster.ts`, `band-invites.ts` | Band membership, sharing, roster, and invite behavior |
| `src/lib/setlist-flow.ts`, `setlist-fuzzy.ts`, `setlist-special-blocks.ts` | Setlist order, matching, and special items |
| `src/lib/attachment-utils.ts`, `setlist-attachments-sharing.ts` | Attachment helpers and access scope |
| `src/lib/stage-mode.ts`, `gesture-utils.ts`, `keyboard-shortcuts.ts` | Stage navigation and reusable input matching |
| `src/lib/offline/db.ts`, `pin.ts`, `hooks.ts` | Account-scoped offline setlist persistence |
| `src/lib/preferences.ts`, `i18n.ts`, `landing-i18n.ts` | Formatting preferences and translation setup |
| `src/lib/env.ts` | Runtime environment-variable validation; server-only |
| `src/lib/prisma.ts` | Prisma client with the PostgreSQL adapter |

Keep business rules in the shared domain modules. Avoid calculating the same financial or access rule independently in a page, API route, and export.

## React UI and state

- `src/components/Dashboard.tsx` owns the main tab selection, URL tab state, keyboard shortcut registration, and lazy-loaded feature tabs/dialogs.
- Feature screens are generally separate components such as `BandsTab`, `SetlistsTab`, `SongsTab`, and `CalendarView`.
- `AuthProvider` and `SettingsProvider` expose session and user preferences to the client tree. `I18nProvider` supplies the main app translations.
- The marketing page uses `LandingLanguageProvider` and landing-specific copy rather than the dashboard translation context.
- Reuse existing modal, toast, loading, and form patterns before adding a new UI primitive.

The app renders with Next.js on the server and hydrates in the browser. Do not derive first-render markup from browser-only storage, current time, or client auth state unless the component explicitly waits until after mount. Keep client-only APIs inside effects or event handlers.

## Data and persistence

- PostgreSQL is the source of truth for application records. Prisma schema changes belong in `prisma/schema.prisma` and a migration.
- See [`DATA_MODEL.md`](DATA_MODEL.md) for ownership, relation, cascade, and financial-field invariants. Some join tables are accessed with raw SQL and are not represented as Prisma relations.
- Runtime Prisma connections use `DATABASE_URL`; `prisma.config.ts` reads `DIRECT_URL` for CLI operations.
- Supabase Auth manages user sign-in; Supabase Storage hosts supported uploaded files.
- `src/lib/env.ts` documents validated server variables. `NEXT_PUBLIC_*` values are browser-visible, not secrets.
- Offline setlists are explicitly pinned and scoped by account in IndexedDB. Do not broaden offline access or cross-account cache behavior without updating the offline-isolation tests.

## Localization and formatting

- Keep dashboard strings in both `src/locales/en.json` and `src/locales/nl.json`.
- Landing-page text is managed separately through `src/lib/landing-i18n.ts` and its related copy; update both languages there too.
- Use the existing settings/preferences helpers for currency, dates, and locale-sensitive values instead of hard-coding a format.
- For UI changes, verify both languages where layout length or wording can change.

## Tests and checks

- `test/` contains Vitest unit/integration tests; selected library tests also live under `src/lib/__tests__/`.
- `e2e/` contains Playwright user-flow tests and uses `/demo` for signed-in flows. Multiplayer coverage uses separate disposable accounts.
- Vitest uses the `@/` alias and Node environment; E2E specs are excluded from Vitest.
- Test file names generally follow the domain (`gig-financials`, `band-sharing`, `setlist-parse-route`, `keyboard-shortcuts`, etc.). Search for an existing test before adding a duplicate.
- Run `npm test` for unit/integration checks, and use the smallest relevant Playwright spec for browser behavior. See [`e2e/README.md`](../e2e/README.md) before running tests that write data.

## Common change recipes

### Add or change a protected API route

1. Check the route's current authentication and response shape.
2. Use `requireAuthUser` where it fits, then perform record-level ownership/membership checks.
3. Validate request input and return an explicit error/status on failure.
4. Add focused tests for success, unauthorized access, and cross-user or cross-band access.
5. Update OpenAPI and documentation if the external contract changed.

### Change financial behavior

1. Update `calculateGigFinancials` or the appropriate shared aggregation.
2. Add focused cases for the affected fee, bonus, advance, lineup, and payment edge conditions.
3. Check all consumers (dashboard, APIs, exports, reports) continue using the shared result.

### Change schema or persistence

1. Update the Prisma schema and generate a migration with `npm run db:migrate`.
2. Review the migration SQL and generated types.
3. Test against a disposable database; never use production for `migrate dev` or `db push`.
4. Document any deploy-time environment or migration requirement.

### Add user-facing strings

1. Update the English and Dutch resource/copy sources.
2. Check the UI in both languages and on a narrow viewport.
3. Add or update an i18n test if the language switch or persisted preference behavior changes.

## Versioned files and release safety

`src/lib/version.ts` and the service-worker cache version in `public/sw.js` are generated by `scripts/getVersion.js`. Release commands can create a commit and tag and push automatically; the npm `version` lifecycle runs `git add -A`. Read [`RELEASE_PROCESS.md`](../RELEASE_PROCESS.md) and do not run release commands as part of ordinary code validation.
