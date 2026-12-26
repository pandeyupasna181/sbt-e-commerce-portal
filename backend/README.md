# SBT Portal Backend

Standalone Express + tRPC + Drizzle/MySQL backend for the SBT portal. It exposes `/api/health`, `/api/trpc`, OAuth routes, storage helpers, and the database schema/migrations.

```bash
pnpm install
cp .env.example .env
pnpm dev       # http://localhost:3000
pnpm build
pnpm start
pnpm db:generate
pnpm db:migrate
```

`DATABASE_URL` is required for database-backed operations. Keep secrets only in the backend environment; never place them in the frontend bundle.
