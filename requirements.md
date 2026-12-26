# SBT Portal Requirements

## Confirmed reference scope
- Reference URL: `https://sbtfrontend-gq2i5wzx.manus.space/app/home`
- The only accessible surface is an identity gateway titled “SBT — Sell Buy Trust”.
- The visible experience contains a split dark/light layout, SBT branding, role-based access copy, seller-verification copy, email/password sign-in, Forgot password, Create account, and “Made with Manus” footer badge.
- No authenticated buyer, seller, product, cart, checkout, notification, support, or admin routes were accessible without credentials. Those areas must not be guessed or represented as complete.

## Functional behavior implemented
- Email and password sign-in validation with a clear success state.
- Create-account view with name, email, password, and confirmation validation.
- Forgot-password view with email validation and a confirmation state.
- Return-to-sign-in navigation from secondary auth states.
- Responsive layout matching the reference composition on desktop and collapsing gracefully on mobile.
- Accessible labels, keyboard-focus states, semantic headings, and live status messages.

## Deferred / blocked by source access
- Buyer and seller workspaces, catalog, cart, wishlist, checkout, orders, support, notifications, and admin modules are deferred because no corresponding reference route or workflow was accessible from the supplied URL.
- A real external payment provider, email delivery, and production account persistence require provider credentials and backend contracts not present in the reference.
