# SBT Portal Deployment Layout

The repository contains independently deployable frontend and backend packages:

- `frontend/`: React/Vite static frontend. Build with `pnpm install && pnpm build`; deploy `frontend/dist` to any static host.
- `backend/`: current interim Express/tRPC/Drizzle API. Set `DATABASE_URL`, run `pnpm install && pnpm check && pnpm build && pnpm start`, and expose port `3000`.
- `backend-java/`: Spring Boot migration target with MySQL, Flyway, Spring Security, and JWT. Build with `mvn clean package`, run with `java -jar target/sbt-portal-api-1.0.0.jar`, and expose port `8080` when the Java phase resumes.

For local development, run `pnpm dev` in `backend/` and `pnpm dev` in `frontend/` in separate terminals. Set `frontend/.env` to `VITE_API_URL=http://localhost:3000`; the frontend tRPC client uses this value for `/api/trpc`. Configure CORS on the backend if frontend and backend use different origins.

For the current phase, set `frontend/.env` with `VITE_API_URL` pointing to the deployed Node API and set `backend/.env` from its example. The supplied MySQL account must be granted access to a separately created `sbt` database before migrations can initialize it. The original root Webdev workspace is retained for the managed preview; `frontend/`, `backend/`, and `backend-java/` are the handoff/deployment copies for independent hosting.
