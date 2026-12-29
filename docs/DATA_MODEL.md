# Data model guide

This guide explains the main persistence boundaries and invariants for contributors. `prisma/schema.prisma` and the committed migrations are authoritative for exact fields, constraints, and database behavior; check both before changing a model.

## Identity and ownership

- `User.id` is GigsManager's internal ID. `User.supabaseId` is the unique Supabase Auth ID. Resolve the authenticated account to the internal ID before querying records that use `userId`.
- User-owned records commonly cascade when their owning user is deleted. Check the relation in the schema rather than assuming every `userId` field has a database foreign key.
- Authentication does not grant record access by itself. Enforce ownership, band membership, or share-link visibility in the server-side route using the existing authorization helpers.

## Main relationship map

```mermaid
erDiagram
    User ||--o{ Gig : owns
    User ||--o{ Setlist : owns
    User ||--o{ BandMember : links
    User ||--o{ Investment : owns
    User ||--o{ ShareLink : creates
    bands ||--o{ Gig : groups
    bands ||--o{ Setlist : groups
    bands ||--o{ BandInvite : invites
    Gig }o--o| Setlist : uses
    Gig ||--o{ GigBandMember : splits
    BandMember ||--o{ GigBandMember : participates
    Gig ||--o{ GigAttachment : contains
    Gig ||--o{ GigMessage : contains
    BandMember ||--o{ GigMessage : authors
    Setlist ||--o{ SetlistItem : contains
    SetlistItem ||--o{ SetlistItemAttachment : contains
    ShareLink ||--o{ ShareLinkGig : selects
    Gig ||--o{ ShareLinkGig : shared_as
```

The diagram only shows relations declared in Prisma. Some join tables and scalar IDs are intentionally not represented as Prisma relations; see the caveats below.

## Core models

| Area | Models | Notes |
| --- | --- | --- |
| Accounts | `User`, `UserSettings`, `NotificationPreference`, `Notification` | `User` is the owner root for most personal data. Preferences/settings are one-to-one; notifications are per user. |
| Gigs and payouts | `Gig`, `GigBandMember`, `BandMember` | A gig is owned by a user, and may reference a `bands` record and a `Setlist`. `GigBandMember` is the per-gig roster/payout join and is unique by `(gigId, bandMemberId)`. |
| Bands | `bands`, `BandInvite`, `BandMember` | `bands` has gigs, setlists, and invites. `BandMember.bands` is a string array of band names, not a foreign-key relation to `bands`; do not treat it as one when changing membership behavior. |
| Repertoire | `songs`, `tags`, `song_attachments`, `song_bands`, `song_tags` | Songs are user-owned. Attachment rows declare a cascading relation to songs. Band/tag join rows are maintained with raw SQL in the songs API and have no declared Prisma relations. |
| Setlists | `Setlist`, `SetlistItem`, `SetlistItemAttachment` | A setlist may be referenced by multiple gigs. Deleting a setlist cascades through its items and item attachments. |
| Sharing | `ShareLink`, `ShareLinkGig` | A share link selects gigs through a unique `(shareLinkId, gigId)` join and stores visibility configuration as JSON. Public access must follow the share-link route's expiry, password, and visibility checks. |
| Collaboration | `GigMessage`, `GigChatRead` | Messages are authored by a `BandMember`. Read markers use `(gigId, userId)` as a compound primary key; `userId` is not declared as a User foreign key. |
| Investments | `Investment`, `InvestmentContributor` | Investments are user-owned. Contributor rows connect an investment and a band member and are unique by that pair; their foreign keys are managed in migration SQL, not declared as Prisma relation fields. |
| Integrations | `ApiToken`, `Webhook`, `WebhookLog` | API tokens store only a token hash. Treat webhook secrets and payload/log data as sensitive; keep them out of client responses and logs. |
| Other user data | `PhotoNote` | Photo annotation/note content is stored in JSON fields and owned by a user. |

## Financial invariants

- Keep calculations in the shared modules: `src/lib/calculations.ts` handles manager earnings, claims, bonuses, advances, and amounts owed; `src/lib/financials.ts` handles expenses, net profit, and member payout distribution; `src/lib/dashboard-financials.ts` aggregates dashboard figures.
- Client payment (`Gig.paymentReceived`) and band payout (`Gig.bandPaid`) represent different events. Do not combine them into one status.
- `Gig.totalFeeOverride` is nullable: `null` means derive gross from performance and technical fees, while a value overrides that total.
- The database currently represents money with `Float` fields. Preserve the existing shared rounding and payout behavior; payout distribution must reconcile exactly to cents.
- Shared-gig redaction is explicit in `src/lib/band-sharing.ts`, not automatic based on a field's name. Currently, `isFinancialHidden` redacts `performanceFee`, `technicalFee`, `managerBonusAmount`, and `technicalFeeClaimAmount`, and clears payment/settlement flags; advances are redacted for non-owners regardless. Other monetary fields such as expenses and `totalFeeOverride` are not in those lists, so do not assume the hidden flag removes every financial value. Confirm the intended visibility policy before changing finance fields or relying on this mode, then update the helper and its owner/band-member tests.
- Gig-local logistics times such as soundcheck and doors-open are stored as `"HH:MM"` strings because they refer to local venue time. Do not silently reinterpret them as UTC timestamps.

## Schema and migration caveats

- Use `prisma/schema.prisma` plus a reviewed migration for schema changes. See [`CODEBASE_GUIDE.md`](CODEBASE_GUIDE.md#change-schema-or-persistence) and [`DEPLOYMENT.md`](../DEPLOYMENT.md) before applying migrations.
- Several model/column names preserve historical casing or snake case (`bands`, `songs`, `song_bands`, `storage_path`). Follow existing mappings and migration history instead of renaming for style.
- `InvestmentContributor` is read and written via raw SQL in the investment API. Its migration declares cascading foreign keys to `Investment` and `BandMember`, but the Prisma model does not declare relation fields.
- The `song_bands` and `song_tags` rows are also maintained through raw SQL; do not assume Prisma relation includes or cascades for them.
- The `al_positions`, `al_settings`, `al_strategy_preferences`, `al_transactions`, and `al_watchlist` models remain in the Prisma schema, but a source search found no references under `src/`. Their ownership and operational status are not established by the app code. Do not repurpose or remove them without checking migration history, database use, and any external/RLS setup; treat credential-like values in these models as sensitive.
- Prisma relations with `onDelete: Cascade` encode real deletion behavior. Review the generated migration and the affected user-data lifecycle before adding or changing a cascade.

## Change checklist

When modifying persistence:

1. Trace the model's callers and API routes, including any raw SQL access.
2. Check ownership and access-control rules separately from database relations.
3. Update the Prisma schema and generate/review a migration; do not use production for development migration commands.
4. Update domain types and API/OpenAPI documentation if the external shape changes.
5. Add focused tests for the changed data behavior and access boundaries.
