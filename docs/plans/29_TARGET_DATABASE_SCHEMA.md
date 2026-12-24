# OMKAN v2 target database schema

Checked: 2026-12-24. The target PostgreSQL schema is organized by domain in `database/migrations/000003`–`000011`, with role codes seeded by `000012`, courier safeguards in `000013`, account security in `000014`, admin permissions in `000015`, catalog safeguards in `000016` and product shipping rules in `000017`. The `000001` platform migration and `000002` legacy staging migration run before them. These migrations are **implemented files, not yet executed SQL**; the VPS PostgreSQL destination has not been provided. See [28](../completed/28_DATABASE_IMPLEMENTATION.md) for the execution and data gates.

## Role and domain coverage

| Role or area | Canonical schema and key records |
| --- | --- |
| Customer | `identity.users`, `customer_profiles`, `addresses`, refresh tokens, OTP, cart, order groups, orders, wishlists, reviews, support, notifications, wallet and points entries |
| Seller | `sellers.profiles`, shops, packages, subscriptions, commissions and adjustments, payout requests and encrypted destinations; products and variants remain in `catalog` |
| Rider | `riders.profiles`, jobs, job events, COD collections, earnings and adjustments, cancellation and payout requests |
| Admin | `identity.roles`, permissions, staff profiles, `system_settings`, setting revisions, `audit_logs`, export jobs and domain records with explicit owners |
| Catalog and stock | `catalog.products`, variants, categories, translations, prices, inventory balances and unique stock movements |
| Order and POS | `commerce.order_groups`, orders, items, events, checkout quotes, price adjustments and optional POS sessions. POS never has a second sales ledger. |
| Payment and liability | `payments` intents, attempts, provider events, verified captures, disbursements and refund transfers; `loyalty` owns wallet and points entries |
| Delivery | `shipping` rates and pickup addresses; `couriers` integration, shipment, event, operation, pickup, return and finance snapshots |
| Other live domains | Marketing, CMS, support, notifications, affiliate, auction, preorder, sourcing, classified and AI have their own domain schemas |

## Data integrity rules implemented in SQL

- UUID primary keys for target records, plus stable legacy IDs where the source has one. `legacy.id_map` links staging rows to target UUIDs.
- Money stored in `bigint` minor units with currency codes; rates and percentages use bounded `numeric` values.
- Unique order number and checkout key; unique provider event/reference, stock movement key, coupon redemption, courier booking/operation key, and rider job collection/earning source.
- Seller and rider entitlements are separate from the `payments.disbursements` record, which has a unique `(source_domain, source_request_id)` key.
- Foreign keys protect ownership and relationships. Status histories and provider timelines are distinct from the canonical order state.
- The generated [domain map](../../database/source/domain-map.json) gives all 160 source tables exactly one proposed domain/handling decision. The source `migrations` table and old popup/alert data remain in archive staging; `frequently_bought_products` and `affiliate_stats` are derived or archived after review.

## Remaining gates before calling the database final

1. Execute all 17 migrations against PostgreSQL. The current machine has no running Docker daemon and the target VPS database will be supplied later. Static structure checks cannot replace a real SQL execution test.
2. Verify source schema drift and import all 160 tables into staging with the read-only importer. Compare source and target counts and hashes.
3. Finish the column-by-column transformation manifest for all 1,513 source fields. `domain-map.json` classifies tables; it does **not** assert every field has a valid target transform.
4. Reconcile orders, stock, payment captures, wallet liabilities, seller/rider payouts, translations and media against a fresh source snapshot. Resolve duplicate source slugs/emails and orphan references before enforcing final target imports.
5. Implement backend write paths and transaction tests for checkout, callback replay, refunds, courier retry, stock adjustment and payout. The database constraints are necessary but cannot alone prove end-to-end business correctness.

The current SQL is a broad target-schema baseline covering the documented roles and domains. It should be revised through new migrations if real source data or business rules expose a mismatch; do not edit a migration after it has been applied.

The indexes support the known order, role, seller, rider and courier lookups. They do not establish capacity for hundreds of thousands of requests per minute. Size connections, read replicas, partitioning, queues and cache policy from measured production-like load after the API queries exist.

