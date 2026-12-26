# SBT E-Commerce Portal

SBT multi-vendor e-commerce portal with a React frontend and a Java Spring Boot REST backend backed by MySQL. The UI follows the supplied SBT workspace reference and includes authenticated marketplace, seller, admin, catalog, cart, and support views.

## Target deployment packages

- `frontend/`: standalone React/Vite frontend. Run `pnpm install && pnpm build` and deploy `dist/` to a static host.
- `backend/`: current interim Express/tRPC/Drizzle API. Run `pnpm install && pnpm check && pnpm build && pnpm start`.
- `backend-java/`: Spring Boot 3.4 / Java 21 migration target using Spring Security/JWT, JPA, Flyway, and MySQL. See its README and `API.md` when resuming the Java phase.

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for local and deployment instructions. The target API uses the separately created MySQL database `sbt`; do not commit database passwords.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
