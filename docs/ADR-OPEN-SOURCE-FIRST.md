# ADR: Open-source-first

Status: Accepted strategy; implementation choices pending validation.

Stop new bespoke commerce, CMS, and admin feature development. Preserve existing Next.js frontend and prototypes as design references. Do not modify the separate manisa-smart-living repository.

Evaluate two paths: native WordPress/WooCommerce with a lightweight theme versus headless WordPress/WooCommerce retaining Next.js. Prefer the native path if it meets the approved visual direction and reduces maintenance. Validate Iranian payment and OTP integrations, Persian RTL, multilingual support, licensing, hosting, security updates, backups and total operating cost before choosing. Avoid paid plugins unless justified. Test in staging, not production.

Evaluate Eclipse hawkBit for firmware rollout and GitHub Releases for app artifacts separately; validate device compatibility, signed artifacts, authorization and rollback. Never expose firmware administration publicly. Existing public admin prototype contains only sample data and is not an authenticated system.

Acceptance: working sample product, cart, checkout sandbox, order administration, content publishing, RTL mobile layout, and documented integration limitations. No migration or removal of existing code until staging validation.
