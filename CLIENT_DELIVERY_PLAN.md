# SBT Sell Buy Trust client delivery plan

## Delivery objective

Deliver a production-oriented multi-vendor SBT marketplace with a React frontend, Node.js backend, MySQL persistence, secure authentication, scoped authorization, seller workflows, buyer commerce, administration, media handling, auditability, testing, deployment documentation, and GitHub delivery.

The active implementation stack is:

- React and Vite for the frontend.
- Node.js and Express for the backend runtime.
- tRPC for the current typed application client contract.
- REST compatibility endpoints for external integrations and deployment consumers.
- Drizzle ORM and MySQL for persistence.
- JWT-backed HTTP-only sessions.
- S3-compatible storage abstraction for media.
- Provider adapters for payments, email, SMS, and shipping.

## Product defaults used unless the client changes them

| Decision | Working default |
|---|---|
| Initial market | India |
| Currency | INR |
| Tax model | GST-ready fields, tax calculation adapter behind configuration |
| Payment provider | Provider-neutral adapter; Razorpay adapter prepared when credentials are supplied |
| File storage | S3-compatible storage abstraction; local filesystem for development |
| Email | Console/local adapter; SMTP or provider credentials required for production delivery |
| SMS/OTP | Disabled in local development; provider adapter behind configuration |
| Shipping | Manual tracking fields first; courier API adapter later |
| Seller verification | Admin review workflow with document metadata and secure media references |
| Product publishing | Organization and store must be active; product must be approved/published |
| Roles | Buyer, seller owner, organization admin, store manager, product manager, reviewer, platform admin |
| Deployment | Frontend static host plus independently deployed Node API and managed MySQL |

## Delivery phases and acceptance criteria

### Phase A — Platform foundation

- Environment validation and secret management.
- MySQL migrations with repeatable local setup.
- Request validation and consistent error responses.
- Health, readiness, structured logging, and audit middleware.
- REST and typed application API contracts.
- Unit, integration, and end-to-end test harness.

**Acceptance:** A clean checkout can run the API, apply migrations, create a user, and execute a test transaction without manual database edits.

### Phase B — Identity and security

- Registration, login, logout, password reset foundation.
- Password policy and secure password hashing.
- Access and refresh session model.
- Profile and security settings.
- Optional email verification.
- MFA/OTP adapter with a development test mode.
- Session listing and revocation.
- Role and permission checks.

**Acceptance:** A user can authenticate, view their profile, revoke a session, and receive the correct response for unauthorized and out-of-scope resources.

**Status:** Implemented in the Node backend. Local sessions are persistent, hashed, expiring, and revocable; email verification, password reset, password change, development OTP, and MFA flags are available. Existing OAuth authentication remains supported. The backend test suite, typecheck, production build, database migration, readiness check, and live registration smoke test passed.

### Phase C — Seller organizations and verification

- Multiple organizations per user.
- Organization membership and invitations.
- Organization roles and scoped permissions.
- Seller onboarding form.
- Business, tax, authorized-person, payout, and verification metadata.
- Document submission and admin review states.
- Resubmission and rejection reasons.

**Acceptance:** An owner can create two organizations, invite an employee to one organization, and prove that the employee cannot access the other organization.

**Status:** Backend foundation implemented: organization memberships, scoped roles, invitations, seller metadata, verification submissions/documents, and admin approval/rejection are available. Browser workflow wiring and full cross-role acceptance testing remain in Phase H.

### Phase D — Stores and catalog

- Multiple stores per organization.
- Store onboarding and approval states.
- Category hierarchy and admin-only category maintenance.
- Product drafts and validation.
- Product approval and publication states.
- Product variants and variant-level SKU, price, and stock.
- Product versioning and major/minor change classification.
- Organization/store/product effective availability.

**Acceptance:** Buyers can only see products whose organization, store, product, and variant states make them available.

**Status:** Implemented through the current milestone: product discovery now requires active organization, active store, and active product states; variants, SKU/price/stock, inventory adjustment history, and catalog approval metadata are available. Product and organization pages are connected to live APIs.

### Phase E — Media and storage

- Media metadata and ownership model.
- Secure upload initiation.
- Local development storage adapter.
- S3-compatible production adapter.
- Image and video validation.
- Processing status and visibility rules.
- Soft deletion and authorization checks.

**Acceptance:** A seller can upload product media, an unauthorized user cannot access its private URL, and an approved public asset can be displayed in the marketplace.

**Status:** Implemented through the current milestone: media metadata, ownership, visibility, ready/deleted lifecycle, scoped access, and authorized private signed URL retrieval are available. The frontend Media Library now persists live asset metadata. Direct provider-backed binary upload remains dependent on storage credentials and bucket policy.

### Phase F — Buyer commerce

- Search, filters, categories, and product detail pages.
- Cart and wishlist UI connected to persistence.
- Address book.
- Checkout validation.
- Payment adapter and payment status lifecycle.
- Orders, order items, inventory reservations, and deduction.
- Shipment tracking fields.
- Cancellation, refund, return, and review foundations.
- Buyer notifications.

**Acceptance:** A buyer can search, add a variant to the cart, pay through the configured adapter, receive an order, and view its status and tracking information.

### Phase G — Administration and operations

- Admin dashboard.
- Seller, organization, store, product, category, and user management.
- Review queues and decisions.
- Platform policies and configurable limits.
- Seller plans and tiers.
- Complete audit explorer.
- Notification and support administration.

**Acceptance:** A platform admin can review a seller submission, approve or reject it with a reason, and see the complete audit trail.

### Phase H — Client delivery hardening

- Browser workflow tests for all roles.
- API integration tests for all protected boundaries.
- Security review and authorization tests.
- Error, empty, loading, and mobile states.
- Deployment files and environment examples.
- Backup and migration runbook.
- CI checks and release checklist.
- Final client walkthrough and known-limitations register.

**Acceptance:** The project can be deployed from the repository using documented steps, and the release checklist passes.

## Current baseline

The repository already contains the React frontend, Node backend, MySQL schema, authentication, organizations, stores, categories, products, cart, wishlist, addresses, orders, inventory deduction, notifications, support tickets, audit events, migrations, deployment documentation, and a verified remote database.

The main remaining work is to expand the domain model and connect every SBT screen to real workflows. The existing UI contains representative screens, but those screens will be upgraded to production workflows phase by phase.

## Client inputs needed before external integrations

The implementation can continue without blocking on these decisions. They are required before production activation of the related providers:

1. Production payment provider and merchant credentials.
2. Production email provider or SMTP credentials.
3. SMS/OTP provider and sender configuration.
4. S3-compatible storage credentials and bucket policy.
5. Shipping provider and tracking API credentials.
6. Final tax, return, refund, and seller verification rules.
7. Production domain names and deployment provider.
8. Admin users and the first production role assignments.

Until those values are supplied, the code will use provider adapters, development implementations, and explicit configuration flags rather than hard-coded external behavior.
