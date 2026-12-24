# Backend remaining work and delivery plan

The goal is functional parity with the documented `install` project, with one write owner per business fact. This file contains **planned or unverified work**, not a list of completed features. Completed source-code work and checks are recorded in [backend implementation](../completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md), [accounts](../completed/32_ACCOUNT_BACKEND.md) and [catalog](../completed/34_CATALOG_BACKEND.md). Each phase keeps code in `backend/internal/modules/<domain>/`, schema changes in numbered `database/migrations/`, and evidence in the matching completed document. Passing compilation alone does not close a phase.

| Step | Remaining backend scope | Completion gate |
| --- | --- | --- |
| 1 | Apply all 17 migrations to PostgreSQL; verify Redis, health, audit and idempotency behavior in a running environment. | Migration checksums, rollback rehearsal, concurrent write and restart tests. VPS PostgreSQL is deferred by the user. |
| 2 | Add phone OTP, OAuth, full live permission mapping, KYC and account lifecycle integration. | PostgreSQL and SMTP tests for delivery/failure, duplicate registration/application, code replay, rate limits, role grants, suspension and session revocation across all account types. |
| 3 | Add digital/wholesale/auction/preorder products, multiple variants, media, translations, category/brand/tax management, bulk import/export, low-stock alerts and stock reservation/release. | Concurrent stock and duplicate SKU/slug tests, seller suspension tests, order/refund ledger reconciliation and the live `install` catalog crosswalk. |
| 4 | Complete seller/area/carrier shipping modes, coupon and discount pricing, quote acceptance with locked revalidation, stock reservation, idempotent checkout, single/multi-seller order creation, order decisions, invoices and returns. | Stock/quote/coupon/idempotency and double-submit tests; one canonical order across panels. |
| 5 | Add payment provider adapters, verified callbacks, COD settlement, wallet, club points, seller/rider payouts and refunds. | Balanced ledger totals, callback replay, rollback and financial reconciliation. |
| 6 | Add rider assignment/reassignment/cancellation/COD/earnings; Steadfast pickup/return/balance/payments/stats/webhooks and rate calculation. Other couriers require their contracts/access. | Same order agrees across admin/customer/seller/rider; timeout/reconcile and authorized provider sandbox tests. |
| 7 | Add POS, marketing/CMS, affiliate, auction, preorder, sourcing, support/chat, notifications, reports, settings, workers/schedulers and Flutter compatibility. | Route and role crosswalk against live source; each flow exercised end to end. |
| 8 | Import/map all source fields, reconcile financial totals, run role-specific staging tests, load/security tests, backup/restore and cutover rehearsal. | Signed-off row and financial totals, performance evidence and rollback rehearsal. |

For every step: define the request/state contract; add the smallest schema change; implement repository, service and HTTP layer; test ownership, transition and replay behavior; run migration and integration tests; update the [feature crosswalk](../completed/source-audit/24_FEATURE_SOURCE_CROSSWALK.md). Provider credentials and user data stay in deployment secrets or the database, never in documentation.

## VPS release work

After the database and business flows pass their gates, size the VPS from load tests; set up TLS, DNS, firewall, secret management, backups with restore tests, monitoring and alerts. Provide object storage and a CDN with access policy, signed uploads/downloads, media validation and lifecycle rules. Run staging with real secrets, verify migrations and health, then rehearse rollback. A single VPS must not be assumed to handle the requested traffic without measured capacity and scaling evidence.

This plan does not mark unfinished backend routes as operational. Current route details are in [the implementation record](../completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md), and the target route inventory is in [the API target](./02_BACKEND_API.md).
