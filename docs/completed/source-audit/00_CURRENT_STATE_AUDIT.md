# OMKAN v2 — current-state audit

Last checked: 2026-12-24 (Asia/Dhaka)

This document separates the running `omkan.shop` system from the proposed `omkan-v2` architecture. It is the starting point for migration planning, not an implementation-complete checklist.

## Evidence and current state

| Area | Observed state | Evidence |
| --- | --- | --- |
| Live website | `omkan.shop` is enabled on Hostinger; web root is `/home/u544937678/domains/omkan.shop/public_html`. | Hostinger website listing, 2026-12-24 |
| Live runtime | PHP `8.3.38`; deployed commit `67811474734cd8e30e8d12a72b84c0470b24f0a9`. | Read-only Hostinger SSH check, 2026-12-24 |
| Current source | Laravel Active eCommerce CMS in `../../install`, GitHub `kaz2cu/OMKAN`, `main`; local commit `6781147` matches the live deploy marker. | `../../install/HOSTINGER_AGENT_GUIDE.md`, local Git, live deploy marker |
| v2 project | This source audit began before the Go API, Next.js preview and migration files were added. The current v2 code status is in the [implementation record](../31_BACKEND_IMPLEMENTATION_PROGRESS.md). | Local `omkan-v2` file inventory at the initial audit; current code record |
| Courier code | `../../install` includes a custom Steadfast adapter, order-linked booking, status lookup, pickup/return and finance pages. `Pathao`, `RedX`, `Paperfly`, UK, international and aggregator entries in `config/couriers.php` are placeholders in this custom manager. Separate legacy addon route files are also present in source. | `../../install/config/couriers.php`, `app/Services/Couriers/SteadfastCourier.php`, `routes/admin.php`, `routes/{steadfast,pathao,redx}.php` |
| Deployment method | The Hostinger guide describes `~/omkan-repo` and `~/deploy.sh`, with exclusions for live `.env`, uploads, storage, vendor and addons. | `../../install/HOSTINGER_AGENT_GUIDE.md` |
| Live admin inventory | Read-only production checks found 160 tables, 12 activated addons, 24 products, 1 order, 11 users, 6 shops and 1 seller. The deployed source contains 433 backend Blade views. | Read-only production database query and deployed commit check, 2026-12-24; `../../install/resources/views/backend` |
| Courier activation | The new courier tables have 0 integrations and 0 shipments; `courier_operations` is absent. Custom courier booking is present in code but is not configured for a live API booking. | Read-only production database query, 2026-12-24 |
| Source parity | Hashes for 1,879 source files matched local `install` after CRLF/LF normalization; four server-only `.DS_Store` files were ignored. Live has 1,102 Blade views across 28 top-level directories and 1,847 direct non-commented route calls in 31 route files. | Read-only Hostinger hash manifest and matching local source inventory, 2026-12-24 |
| Data volume and flags | 80 of 160 tables contain rows, 80 are empty. The `payment_methods` table has 25 rows and none marked active, while `paytm_payment` and `cash_payment` settings are 1. Live theme is `nexa`; Kazi API, global fallback, image and voice flags are 1; AI is 0. | Read-only production counts and allowlisted nonsecret settings, 2026-12-24; [18_LIVE_CONFIGURATION_SNAPSHOT.md](./18_LIVE_CONFIGURATION_SNAPSHOT.md) |

## Claims still needing live verification

- `03_DATABASE_SCHEMA.md` gives the correct live table count of 160, but its table-by-table mappings have not been checked against a schema export.
- The 12 activated addons and selected nonsecret feature flags were inventoried in [08_ADMIN_LIVE_PARITY.md](./08_ADMIN_LIVE_PARITY.md). Payment credentials and gateway transactions have not been tested. Source files and menu entries alone do not prove an integration is active.
- Order and courier shipment counts were measured. Payment history, refunds, seller balances, uploaded media and SEO URL counts have not yet been measured.
- Authenticated admin screens could not be opened during this audit; the live menu evidence comes from the exact deployed Laravel source, not an interactive UI walkthrough.
- The detailed route, view, class, menu and settings inventories are in the [source audit folder](./19_LIVE_ROUTE_DECLARATIONS.md). [23_LIVE_GAP_REGISTER.md](../../plans/23_LIVE_GAP_REGISTER.md) distinguishes filled documentation gaps from behavior still needing authenticated or transaction-level evidence.
- The current Steadfast screens have not been verified against a merchant API key and real parcel data in this audit.
- Customer, seller and rider Flutter API compatibility needs an endpoint-by-endpoint inventory before v2 implementation.

The work following this audit is tracked in the [gap register](../../plans/23_LIVE_GAP_REGISTER.md) and [plans index](../../plans/README.md).

## Source-of-truth rule

The [plans folder](../../plans/README.md) describes the target system. Use the live Hostinger state and `../../install` source as evidence for the current system; record any conflict in the parity matrix before implementing it in v2.

