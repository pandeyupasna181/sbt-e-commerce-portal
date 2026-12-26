# SBT Portal Requirements

## Product model
SBT is a multi-vendor marketplace built around one verified identity with multiple roles. A user can act as a buyer, own or manage seller organizations, work in multiple stores, and receive scoped platform permissions. The core hierarchy is Organization → Store → Product → Variant → Inventory, with media and audit context attached to each domain.

## Authenticated workspace
The post-login workspace must provide the SBT dashboard shown in the supplied reference: a dark scoped-navigation sidebar, organization switcher, notification/account controls, responsive content area, role snapshot, workflow continuation, and effective product availability visualization.

## Required domains
The portal navigation covers identity/profile, organizations, stores, products, media, categories, security, sessions, admin dashboard, review queues, permissions, platform settings, audit explorer, marketplace, search, cart, and help centre.

## State and workflow rules
Seller organizations, stores, and products follow draft → submitted → under review → approved/active or rejected/changes required flows. Product editing supports versions: an approved published version remains live while a major change is under review. Minor changes may apply directly. Effective buyer availability is calculated from parent organization status, store status, and product publication state instead of blindly mutating every child record.

## Security and authorization
The architecture requires RBAC plus organization/store scope. Sensitive actions answer who is authenticated, which permission they have, and which organization/store is in scope. The target identity design supports email/password and mobile/OTP, configurable password policies, future MFA, access/refresh token sessions, immediate membership revocation, and auditable administrative actions.

## Seller and catalog capabilities
Seller onboarding collects personal/business details and verification documents. Organizations can have members with organization-level or store-level roles. Stores have media and approval workflows. Products support categories controlled by SBT Admin, details, attributes, variants, seller or system SKUs, prices, inventory, product media, versioning, suspension, and buyer visibility.

## Media and platform controls
Media includes verification documents, organization/store assets, product images, and videos. Uploads are authorized and policy-validated before secure storage and processing. Media has ownership, visibility (public/private/restricted), status, and soft deletion. Limits such as stores, employees, products, image/video counts, file size, and allowed types are configuration-driven.

## Current implementation boundary
The repository now contains a standalone React/Vite frontend and a target Java 21 Spring Boot REST backend with Spring Security/JWT, JPA, Flyway, MySQL migrations, validation, exception handling, and persisted users/products. The backend foundation covers health, registration/login, JWT-protected catalog writes, product search/filtering, and the initial organization/store/category/audit schema. The UI still includes representative authenticated views for the broader SBT workspace. Full production workflows for seller onboarding, scoped memberships, media storage, inventory reservations, checkout, payments, notifications, support, and order tracking remain implementation phases; they are documented as extensions rather than presented as completed static behavior.
