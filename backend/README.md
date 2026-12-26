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
