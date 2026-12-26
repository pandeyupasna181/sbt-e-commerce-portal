# SBT Portal Architecture & Design

## Reference-led design
The implementation follows the live SBT identity gateway and supplied post-login workspace screenshot: dark scoped navigation, warm neutral workspace canvas, white rounded panels, editorial serif page headings, coral action color, and compact role/status labels.

## Domain map from the master plan
Identity & Access, User Profile, Seller Organization, Seller Verification, Store Management, Membership, Authorization, Product Catalog, Product Review & Moderation, Category Management, Inventory, Media Management, Platform Configuration, Administration, and Audit & Activity. These are business boundaries, not premature microservices.

## Core business invariants
- One SBT user can hold buyer, seller, employee, and authorized platform roles.
- Access is RBAC plus organization/store scope; role names are not a substitute for permissions.
- Organization → Store → Product status determines effective buyer availability.
- Approved product version remains live while a major edit is under review.
- Administrative decisions record actor, action, resource, reason, timestamp, and relevant previous/new values.
- Media is policy-validated, owned by a domain context, visibility-scoped, and soft-deleted.

## Phased delivery
1. Foundation: repository, environment, frontend/backend foundation, database, identity, logging, API standards.
2. Identity & User: registration, email/password, mobile/OTP architecture, verification, profile, tokens, authorization.
3. Seller Organization: onboarding, documents, applications, review, approval/rejection/resubmission.
4. Store Management: creation, media, review, approval, suspension, effective availability.
5. Employees & Permissions: memberships, roles, scopes, store assignment, access revocation.
6. Categories & Configuration: hierarchy, limits, media policy, seller plans.
7. Product Catalog: drafts, details, attributes, variants, SKU, validation, inventory, submission.
8. Media System: authorized uploads, storage abstraction, processing, visibility, soft deletion.
9. Product Review: queues, decisions, change requests, history, versions.
10. Inventory: variant stock, history, low-stock architecture, reservation preparation.
11. Admin Control Plane: dashboards, seller/store/product/category/settings/policy management, audit.
12. Buyer Platform: separate requirements discovery before finalizing search, cart, checkout, orders, returns, and reviews.

## Current implementation
The React/TypeScript frontend includes the authenticated shell and representative views for the domains above, with client-side navigation, search, role/status displays, review queue actions, org switching, settings toggles, marketplace/cart flows, responsive behavior, and the supplied visual language. The target backend is independently deployable under `backend-java/`: Java 21, Spring Boot REST, Spring Security/JWT, JPA repositories/services/controllers, Bean Validation, Flyway migrations, and MySQL persistence. The legacy `backend/` Node/tRPC package is retained only as a transition scaffold. The Java foundation currently implements health, registration/login, JWT authentication, and persisted product catalog operations; the remaining domain modules are phased work rather than fake completed behavior.
