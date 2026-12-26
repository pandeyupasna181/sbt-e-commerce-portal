# SBT Portal Backend

Standalone Express + tRPC + versioned REST + Drizzle/MySQL backend for the SBT portal. It exposes health/readiness contracts, `/api/trpc`, OAuth routes, storage helpers, and database migrations.

Before running migrations, an administrator must create the requested `sbt` database and grant the supplied account access:

```sql
CREATE DATABASE sbt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON sbt.* TO 'mytaxuser'@'%';
FLUSH PRIVILEGES;
```

Then:

```bash
pnpm install
cp .env.example .env
pnpm dev       # http://localhost:3000
pnpm build
pnpm start
pnpm db:generate
pnpm db:migrate
pnpm test
```

Platform endpoints:

- `GET /api/health` — backward-compatible liveness check.
- `GET /api/v1/health` — versioned liveness contract.
- `GET /api/v1/readiness` — checks MySQL connectivity and returns `503` when the API is not ready.
- `GET /api/v1/meta` — public API metadata and configured environment details.

Phase 1 also adds request IDs, CORS allow-listing, security headers, production environment validation, consistent internal-error responses, and an isolated Vitest configuration. `DATABASE_URL` is required for database-backed operations. Keep secrets only in the backend environment; never place them in the frontend bundle. This Node/Drizzle package is the active backend for the current delivery.

## Phase 2 identity and security

The backend now persists local authentication sessions in `authSessions`. Session tokens are stored only as SHA-256 hashes, have a bounded expiry, and can be listed or revoked through `auth.sessions`, `auth.revokeSession`, and `auth.revokeAllSessions`. Request authentication rejects revoked and expired local sessions while preserving OAuth compatibility.

Additional procedures include `auth.requestEmailVerification`, `auth.verifyEmail`, `auth.requestPasswordReset`, `auth.resetPassword`, `auth.changePassword`, `auth.requestOtp`, `auth.verifyOtp`, `auth.enableMfa`, and `auth.disableMfa`. Verification, reset, and OTP records are single-use and time-limited. Development mode returns raw test tokens/codes for local testing; production mode does not expose them and requires an email/SMS provider adapter.

Apply migrations with `pnpm db:migrate`. If a database was provisioned from the earlier manually-applied marketplace SQL, run `drizzle/0001_sbt_marketplace.sql` once before `drizzle/0002_identity_security.sql`, then use the normal Drizzle workflow for clean environments.

## Phases 3–5 seller, catalog, and media APIs

Organizations now expose scoped `members`, `invite`, `acceptInvitation`, `updateMemberRole`, `submitVerification`, `addVerificationDocument`, and admin-only `reviewVerification` procedures. Organization access is checked against active memberships and roles rather than relying only on a user-wide seller flag.

Catalog operations include `variants.list`, `variants.create`, `variants.updateStock`, and `inventory.history`. Product variants have independent SKUs, prices, attributes, and stock; every stock adjustment creates an immutable movement record.

Media operations include `media.create`, `media.list`, and `media.delete`. They enforce organization ownership and store metadata such as storage key, MIME type, size, visibility, and lifecycle status. The `0003_seller_catalog_media` migration creates these Phase 3–5 tables. S3 upload signing remains behind the storage-provider configuration and is not enabled without bucket credentials.
