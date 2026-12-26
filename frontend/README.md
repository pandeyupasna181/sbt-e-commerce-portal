# SBT Portal Frontend

Standalone React 19 + TypeScript + Vite frontend for the SBT multi-vendor portal.

```bash
pnpm install
cp .env.example .env
pnpm dev       # http://localhost:5173
pnpm build     # dist/
pnpm preview
```

Set `VITE_API_URL` to the deployed backend URL when wiring API calls. The UI uses the SBT reference styling and responsive authenticated workspace.
