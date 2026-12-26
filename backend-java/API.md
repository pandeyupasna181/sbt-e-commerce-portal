# SBT REST API Contract

All JSON endpoints are under `/api`. Login/register return `{ accessToken, tokenType, user }`; send subsequent credentials as `Authorization: Bearer <accessToken>`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Readiness check |
| POST | `/api/auth/register` | No | Create buyer account |
| POST | `/api/auth/login` | No | Issue JWT |
| GET | `/api/products` | No | Search/list published catalog |
| GET | `/api/products/{id}` | No | Product detail |
| POST | `/api/products` | Yes | Create seller product draft |
| PATCH | `/api/products/{id}/status?value=ACTIVE` | Yes | Workflow state transition |
