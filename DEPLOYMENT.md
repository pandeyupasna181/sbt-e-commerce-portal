# SBT Portal Deployment Layout

The repository now contains two independently deployable packages:

- `frontend/`: React/Vite static frontend. Build with `pnpm install && pnpm build`; deploy `frontend/dist` to any static host.
- `backend/`: Express/tRPC/Drizzle API. Set backend environment variables, run `pnpm install && pnpm build && pnpm start`, and expose port `3000`.

For local development, run `pnpm dev` in `backend/` and `pnpm dev` in `frontend/` in separate terminals. Set `frontend/.env` to `VITE_API_URL=http://localhost:3000`; the frontend tRPC client uses this value for `/api/trpc`. Configure CORS on the backend if frontend and backend use different origins.

The original root Webdev workspace is retained for the managed preview; the two folders are the handoff/deployment copies requested for independent hosting.
