# Proposed architecture

Modular monolith: Next.js storefront/admin, NestJS API, PostgreSQL/Prisma, Redis for OTP throttling, S3-compatible storage. Evaluate CMS before adoption to avoid duplicate auth/database ownership. Docker and CI. Separate release administration and delivery trust boundaries. Provider adapters for SMS/payment. Integer IRR amounts with explicit toman display. Immutable order price snapshots, transactional inventory, verified idempotent payment callbacks. Secure sessions, CSRF defenses, RBAC and audit logs. Signed release artifacts; keys outside Git. Domain/providers TBD.
