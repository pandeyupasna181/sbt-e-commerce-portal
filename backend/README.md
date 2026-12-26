# SBT Portal Backend

Standalone Express + tRPC + Drizzle/MySQL backend for the SBT portal. It exposes `/api/health`, `/api/trpc`, OAuth routes, storage helpers, and the database schema/migrations.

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
```

`DATABASE_URL` is required for database-backed operations. Keep secrets only in the backend environment; never place them in the frontend bundle. This Node/Drizzle package is the interim backend requested for the current phase; `backend-java/` remains the Spring Boot migration target.
