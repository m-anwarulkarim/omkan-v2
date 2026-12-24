# External integration contracts and activation evidence

Checked on 2026-12-24 against deployed `install` source and selected nonsecret live settings. This document separates **source present**, **configured**, and **successful transaction tested**. A route, settings form or addon activation flag establishes only the first or second condition. Do not copy keys, tokens, full provider responses or customer data into this repository.

## Status terms

| Term | Meaning |
| --- | --- |
| Source present | Controller, route, view or adapter exists in the matching deployed commit. |
| Configured | Production has nonempty relevant configuration; a safe presence test is needed without exposing values. |
| Transaction tested | A signed callback, booking, SMS or provider response was verified with a real/sandbox transaction and matching local record. **Not performed in this audit.** |
| Placeholder | UI card or planned route without an operational adapter in the custom manager. |

## Steadfast custom manager

- Current adapter: `../../install/app/Services/Couriers/SteadfastCourier.php`; base `https://portal.packzy.com/api/v1`; headers `Api-Key`, `Secret-Key` and JSON content type. `create_order`, `status_by_cid`, `parcel_states`, `trackings_by_invoice`, and generic GET/POST are used by the custom admin pages.
- Current admin: `../../install/app/Http/Controllers/CourierManagementController.php` and `SteadfastAdminController.php`; settings, order-linked create/refresh/reconcile, overview, parcels, lookup, pickup, return, balance/payments/stats. The production custom tables contain **0 integrations and 0 shipments**, while the operations table is absent. This is source present, not configured/transaction tested.
- Provider API screenshots supplied by the user show booking, bulk booking, status by consignment/invoice/tracking, parcel states, stats, pickup, returns, balance, payments, police-station lookup and fraud score. Only endpoints used by the existing adapter/admin pages are current functionality; the rest are future candidates. Verify provider documentation and account permissions before implementation.
- V2 request contract: one order/invoice, recipient name/phone/address, COD amount, note and optional item description. Store an idempotency key, request checksum, booking attempt, response classification, consignment/tracking ID and status history. Mask phone/address in logs. Do not retry a `401` with the same bad credentials; back off on `429`; reconcile an uncertain create before retrying.
- Status polling should respect the provider's 60-second cache noted in the supplied guide. Prefer a verified webhook when available; verify signature/secret, deduplicate event ID and replay safely. Do not mark payment settled on a rider's `*_approval_pending` status.

## Other courier providers

`../../install/config/couriers.php` contains 33 custom-manager cards. The only card with `mode=api` is Steadfast; the other 32 have `mode=coming_soon`: Bangladesh Pathao, RedX, Paperfly; 13 UK providers; 12 international providers; and 4 aggregators. Separate legacy route files `routes/pathao.php`, `redx.php`, `shiprocket.php`, `steadfast.php` contain addon-era operations, but their existence is not proof of an active custom integration. The live `addons` table has no activated records named for these couriers.

For every future provider, first document merchant eligibility, API edition/base URL, authentication, booking payload, COD/currency, tracking, cancellation/return, pickup, label, rate limit, webhook, sandbox, error codes, data retention, and account permissions. Then implement a provider adapter behind a shared booking/status/operation interface. Keep an unsupported card informational until all of these are tested.

## Payments and wallet

- Current source: gateway controllers under `../../install/app/Http/Controllers/Payment/`, callback routes in `routes/web.php` and gateway route files, plus admin payment settings and manual methods. Do not infer enabled gateways from controller count. Selected live flags show `cash_payment=1` and `paytm_payment=1`; the `paytm` and `offline_payment` addon records are activated. No gateway transaction was tested.
- The live `payment_methods` table has 25 provider rows and **zero** rows with `active=1`, despite the Paytm/cash settings above. These are separate settings paths; the actual checkout options need an authenticated live check before documenting any provider as operational. See [18_LIVE_CONFIGURATION_SNAPSHOT.md](../completed/source-audit/18_LIVE_CONFIGURATION_SNAPSHOT.md).
- For each provider document initiation, redirect/SDK flow, callback/webhook URL, signature verification, provider transaction ID, gross amount, currency, fee, success/failure/cancel states, refund and reconciliation. A provider event ID must be unique; duplicate callbacks return the stored result without a second order/ledger effect.
- COD, wallet, manual/offline payment, package purchase and order re-payment are distinct payment intents. Do not share a mutable “paid” toggle as their sole audit record. Financial actions require ledger entries and admin permission boundaries.

## SMS/OTP, email, push and social

- `otp_system` is an activated addon record; `app/Services/OTP/` has Fast2sms, Mimo, Mimsms, Msegat, Nexmo, Sparrow, SslWireless, Twillo and Zender adapters. The selected live flags do not prove any particular provider is configured or sending successfully.
- Document template identifier, destination scope, provider, language, expiry, retry limit, rate limit, delivery result and failure fallback for login, registration, status updates and password reset. Never log a full OTP.
- Email templates, SMTP and Firebase notification settings need template ownership, opt-in/opt-out, queue/retry, dead-token cleanup and event-to-message mapping. Customer, seller and rider notifications should be triggered after the business transaction commits.
- OAuth/social revocation source exists in `app/Services/SocialRevoke.php` and `app/Services/Revoke/`; target token storage and revocation must be provider-specific and tested.

## Kazi Platform API and media search

Current source: `app/Services/KaziPlatformApiService.php`, `ExternalSourcingOrderController.php`, `ExternalSourcingAdminController.php`; admin settings at `customization/kazi-api`, smart search and media search. The source calls `/api/v1/ext/ping`, `/api/v1/ext/search`, `/api/v1/ext/search/global` and `/api/v1/ext/search/image`; `routes/web.php` requires `routes/sourcing.php`. The live `external_sourcing_orders` table has 0 rows. Current code and settings pages do not prove a fulfilled external order.

Target contract: feature flag and country, API base URL/key storage, connected/global fallback order, timeout/cache, image upload limits, product quote expiry, markup/currency, supplier data redaction, customer confirmation, payment ownership, external order code, admin fulfillment states and failure/retry path. Preserve a cached product snapshot so an expired source link does not silently change the price.

## Feeds, analytics, maps, storage and AI

- Google Merchant feed and Facebook Catalogue routes in `routes/admin.php` include XML/CSV/TXT generation and manual product sync. Define feed schemas, product eligibility, credentials, retry and discrepancy report before v2 replacement.
- Google Analytics, Tag Manager, Pixel/CAPI, Facebook comments/chat, WhatsApp, maps/geocoding, S3/local uploads and social login all require separate config/consent/secret ownership. A script field or settings page is not an integration test.
- AI source includes prompt templates and token usage; selected live `ai_activation=0`. V2 AI module is optional until a provider, quota, prompt policy and successful request are verified.

## Integration test record template

For each provider keep a nonsecret record: provider/profile, sandbox or production, source commit, config-presence result, request type, test reference (redacted), timestamp, HTTP/provider result class, local DB change, duplicate/retry result, reviewer and next action. Avoid putting real credentials or full personal payloads in docs.

See [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md) for business effects and [14_VERIFICATION_AND_ROLLOUT.md](./14_VERIFICATION_AND_ROLLOUT.md) for release gates.

