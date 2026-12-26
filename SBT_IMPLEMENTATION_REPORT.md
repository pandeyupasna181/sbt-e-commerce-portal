# SBT E-Commerce Portal implementation report

**Report date:** 27 December 2026  
**Repository:** `pandeyupasna181/sbt-e-commerce-portal`  
**Latest commit:** Phase 2 identity/security implementation (pending push)

## Delivery status

The current active stack is React/Vite for the frontend and Node.js, Express, tRPC, Drizzle ORM, and MySQL for the backend. The Java Spring Boot project remains in the repository as a future migration target, but it is not the active backend for this phase.

The latest Node implementation has been pushed to the public GitHub repository. The remote `sbt` database is reachable, migrations are applied, and the main authenticated commerce flow has been tested against the real database.

## Repository layout

| Path | Purpose | Status |
|---|---|---|
| `frontend/` | Standalone React/Vite frontend | Active |
| `backend/` | Standalone Node.js API | Active |
| `backend-java/` | Spring Boot migration target | Preserved for later phase |
| `DEPLOYMENT.md` | Local and deployment instructions | Updated |
| `requirements.md` | Product requirements and implementation boundary | Updated |
| `architecture.md` | Architecture and phased delivery plan | Updated |

## Backend functionality implemented

The Node backend exposes tRPC procedures under `/api/trpc` and a health endpoint at `/api/health`.

### Identity and access

- User registration with email, phone, name, and password.
- Scrypt-based password hashing with per-user salts.
- Login with credential validation.
- Signed session cookies using the existing JWT session mechanism.
- Logout and session clearing.
- Authenticated user lookup.
- Profile read and update.
- Existing OAuth session compatibility is retained.

### Phase 2 security hardening

- Persistent local sessions with hashed token storage, expiry, last-used timestamps, user-agent, and IP metadata.
- Local-session revocation enforced in the request context; revoked and expired local sessions are rejected.
- Session listing, single-session revocation, and revoke-all support.
- Single-use, expiring email-verification and password-reset tokens.
- Password change and reset flows revoke existing local sessions after a successful reset.
- Development OTP challenge and verification with ten-minute expiry and five-attempt limit.
- Development-only raw verification/reset/OTP values; production responses never expose them.
- MFA enable/disable flags persisted on the user account.
- OAuth/Manus sessions remain compatible and are not incorrectly required to have local session rows.

### Phases 3–5 seller, catalog, and media foundation

- Organization membership records with owner, admin, store manager, product manager, and viewer roles.
- Organization invitations with hashed, expiring acceptance tokens and email matching.
- Seller business metadata, verification submissions, verification documents, admin approval/rejection, and rejection reasons.
- Product variants with independent SKU, price, attributes, active state, and stock.
- Inventory movement history with scoped stock adjustments and negative-stock protection.
- Media asset metadata with private/public visibility, ownership checks, ready/deleted lifecycle, and product/organization scope.
- New migration `0003_seller_catalog_media` applied to the configured database.

Binary S3 upload signing and production email/SMS delivery remain provider-dependent. The current media API persists secure asset metadata and storage keys; production bucket credentials and policy are required before enabling external upload URLs.

The frontend now connects the Organizations, Products, and Media Library pages to live procedures. Public product discovery enforces active organization and store state, and authorized users can request private media URLs through the backend storage abstraction.

### Seller and catalog workflows

- Organization creation and listing.
- Organization ownership checks.
- Organization status changes.
- Store creation and listing.
- Store ownership checks through the parent organization.
- Category listing and admin category creation.
- Product creation with SKU, price, inventory, store, and organization data.
- Public active-product listing.
- Product search by name.
- Product lookup by ID.
- Draft-to-active product status transition.
- Product ownership checks for seller operations.

### Buyer workflows

- Cart listing.
- Add product to cart.
- Quantity update.
- Remove one cart item.
- Clear cart.
- Wishlist listing.
- Wishlist add/remove toggle.
- Address creation and listing.
- Order creation from the authenticated cart.
- Inventory deduction when an order is placed.
- Cart clearing after successful order creation.
- Order listing.
- Order status update with owner/admin authorization.
- Order notifications.

### Platform workflows

- Notification listing.
- Notification read status updates.
- Support ticket creation and listing.
- Admin statistics for users, organizations, stores, products, and orders.
- Admin audit-event listing.
- Audit records for registration, profile updates, organization creation, store creation, product creation, status changes, order creation, and support tickets.

## Database status

The database connection uses the supplied MySQL server and account. The target database is `sbt`.

The database was verified with:

```text
Host: 13.233.107.103
Port: 3306
Database: sbt
User: mytaxuser
```

The password is stored only in the ignored local environment file and was not pushed to GitHub.

The repository now contains three application migrations:

1. `0000_initial_users`
2. `0001_sbt_marketplace`
3. `0002_identity_security`

The following 13 application tables are present:

```text
users
organizations
stores
categories
products
addresses
cartItems
wishlists
orders
orderItems
notifications
supportTickets
auditEvents
```

Phase 2 additionally adds `authSessions`, `emailVerificationTokens`, `passwordResetTokens`, and `otpChallenges`, plus `emailVerifiedAt` and `mfaEnabled` on `users`.

## End-to-end verification

A live API test was executed against the remote `sbt` database.

| Workflow | Result |
|---|---|
| Register a new user | Passed |
| Hash and store password | Passed |
| Create authenticated session | Passed |
| Create organization | Passed |
| Create store | Passed |
| Create product | Passed |
| Product starts in `DRAFT` | Passed |
| Activate product | Passed |
| Add product to cart | Passed |
| Create delivery address | Passed |
| Create order | Passed |
| Create order item | Passed |
| Deduct inventory | Passed |
| Clear cart after checkout | Passed |
| Create order notification | Passed |
| Persistent local session created during registration | Passed |
| Readiness against live database | Passed |

The tested order total was `399.98`. Product inventory changed from `5` to `3` after purchasing quantity `2`. The cart was empty after checkout, and the order notification was persisted.

The API also passed a live health check:

```json
{"status":"ok"}
```

## Frontend status

The React application keeps the supplied SBT workspace design and navigation structure. The following frontend features are connected to the live Node API:

- Registration.
- Login.
- Session cookie authentication.
- Product listing.
- Product search.

The remaining SBT screens are present visually and have backend procedures available for most workflows, but their complete interactive wiring is the next frontend integration phase. The outstanding screens include:

- Organization create/edit forms.
- Store create/edit forms.
- Product create/edit form.
- Persisted cart screen.
- Address selection during checkout.
- Order history screen.
- Wishlist screen.
- Notifications screen.
- Support ticket form and ticket list.
- Admin statistics and audit views.
- Review queue actions.
- Media upload workflow.
- Payment provider integration.

These screens should not be described as fully end-to-end complete until their browser actions are connected to the procedures and tested against the remote database.

## Build and test results

The following commands passed:

```bash
cd backend
pnpm check
pnpm build
pnpm db:generate
```

```bash
cd frontend
pnpm check
pnpm build
```

A live Node server smoke test passed on `/api/v1/readiness` and local registration against the Phase 2 schema. The existing 126-test backend suite, TypeScript check, and production build also passed.

## Local setup

### Backend

```bash
cd backend
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm check
pnpm build
pnpm start
```

The local environment file must contain the MySQL connection string. The password character `@` must be URL-encoded as `%40` inside `DATABASE_URL`.

### Frontend

```bash
cd frontend
pnpm install
printf 'VITE_API_URL=http://localhost:3000\n' > .env
pnpm dev
```

The frontend and backend run independently. The frontend can be deployed to a static host, while the backend can be deployed to a Node.js service exposing port `3000`.

## GitHub delivery

The latest implementation is available at:

<https://github.com/pandeyupasna181/sbt-e-commerce-portal>

The latest remote commit is:

```text
dbd29192fdf741dd5aeed9aba15062ad47621bec
```

The repository contains separate deployable frontend and backend packages. Secrets are excluded from the repository.

## Next implementation phase

The backend foundation and database workflows are in place. The next phase is frontend integration testing and UI completion. Each existing SBT screen should be connected to its corresponding tRPC procedure, followed by browser tests for seller onboarding, catalog management, cart, checkout, orders, notifications, support, and admin workflows.
