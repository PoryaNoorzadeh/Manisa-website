# Manisa Website — Product Requirements v0.1

Status: Product roadmap. See delivery status below.

## Goal
A Persian-first, responsive smart-home brand website, commerce platform and controlled software release service. Support English and Arabic with RTL/LTR architecture. Initial product: Wi-Fi Matter touch wall switch; avoid unverified certification claims.

## Public experience
Home, products, product detail, cart, checkout, contact, about, blog and article detail. Mobile OTP login; account, addresses and order history. Guest browsing and cart; authenticate at checkout. Prices and stock validated server-side; payment verified server-side with idempotent callbacks. Admin can manage products, prices, stock, orders, articles and news.

## Roles
Customer, admin, super admin. Super admin manages admin lifecycle and permissions. Release publishing requires explicit permission. Audit administrative actions. Strong MFA for privileged accounts.

## Release service
Private administration, separate device/app delivery API. Draft, validation, publish, pause, revoke; hardware compatibility, version, checksum, signature, release notes, staged rollout. Matter OTA Provider/Requestor integration must be validated against device implementation. Android updates require matching signing identity. No credentials or signing keys in Git.

## Acceptance criteria
- Responsive RTL/LTR pages and keyboard-accessible controls.
- OTP expiration, throttling and replay prevention.
- Customers cannot access other customers' orders or admin routes.
- Server validates price, inventory and payment before fulfillment.
- Super admin can grant/revoke admin permissions with audit trail.
- Unauthorized users cannot publish releases; devices reject incompatible or invalidly signed firmware.

## Open decisions
Actual app design tokens, domain, SMS/payment providers, shipping policy, product assets, OTA transport and signing infrastructure. No production integration claimed.

## Milestones
M0 requirements; M1 benchmark; M2 IA/wireframes; M3 design tokens; M4 Figma; M5 backend; M6 storefront/blog; M7 commerce/auth; M8 admin; M9 releases; M10 QA; M11 deployment.

## Current delivery status

- M6: Persian public site and catalog are available in the Lovable-based app, with demo contact.
- M7: Checkout, payment integration and customer sign-in are deferred. Staff sign-in uses a separate password and TOTP flow.
- M8: Server-side administration, granular roles, editable catalog and articles, and audit history are implemented.
- M9: Signed release administration, the scoped delivery API and the supervised Matter Provider pilot are implemented. The Android app has a signed-update pilot on its integration branch. Production rollout requires operator signing credentials, device identity and hardware validation. See the [M9 pilot guide](M9_OTA_PILOT.md).
- M10/M11: Automated site and release-service checks are available. Production domain, durable hosting, and integration rollout are deployment work. See the [operator guide](ADMIN_AND_RELEASES.md).
