# OMKAN admin: live-to-v2 parity audit

Checked: 2026-12-24 (Asia/Dhaka)

## Verdict and evidence levels

**The full live admin panel has not arrived in `omkan-v2`.** Next.js preview pages and selected Go admin API routes exist, but the panel is not connected end to end or deployed. See the [current implementation record](../31_BACKEND_IMPLEMENTATION_PROGRESS.md). `05_ADMIN_PANEL.md` lists 53 **proposed** admin routes. A route in that document is not a working feature.

This audit compares the production database and deployed Laravel commit with `../../install` (the matching local source) and the proposed v2 documents. Production access was read-only. The authenticated admin UI was unavailable, so the source sidebar and Blade views establish *available code and menu entries*, not proof that every screen or transaction works. The public `/admin` URL redirected to authentication. No real order, payment, courier booking, refund or other mutating action was performed.

| Evidence | Observed result | What it proves |
| --- | --- | --- |
| Deployed source | Live deploy marker and local `install` are commit `67811474734cd8e30e8d12a72b84c0470b24f0a9` | Source inspection applies to the deployed release; excludes server-only addon files. |
| Admin UI source | 433 `resources/views/backend/**/*.blade.php` files and 263 unique static translated sidebar labels (normalized whitespace) | Wide existing admin surface; does not prove all menu items are enabled or used. |
| Production DB | 160 tables; 24 products, 1 order, 11 users, 6 shops, 1 seller; 319 business settings rows | Current table and row counts only; no personal or credential data copied. |
| Addons table | 12 records, all marked activated | Database activation flags, not transaction tests. |
| Payment-method flags | 25 rows in `payment_methods`, none with `active=1`; separate `cash_payment=1` and `paytm_payment=1` settings | Provider availability cannot be inferred from one flag; checkout and callbacks need an authenticated test. |
| New courier tables | 0 `courier_integrations`, 0 `courier_shipments`; `courier_operations` table absent | Custom courier workflow is not configured for live booking; operation migration remains unapplied. |
| v2 directory | Platform foundation, preview pages and selected admin API handlers exist; no operational panel or deployment | No live admin feature parity can be claimed. |

## Live modules and configuration

The activated addon records are: `affiliate_system`, `auction`, `club_point`, `customer_app`, `delivery_boy`, `offline_payment`, `otp_system`, `paytm`, `pos_system`, `refund_request`, `seller_subscription`, and `wholesale`. The live `addons/` directory had no module subdirectories at audit time; addon activation flags alone are therefore insufficient to certify every addon workflow. Existing routes and bundled views can still serve some features.

Selected nonsecret settings: `vendor_system_activation=1`, `wallet_system=1`, `pos_activation_for_seller=1`, `guest_checkout_activation=1`, `enable_auction_products=1`, `product_query_activation=1`, `newsletter_activation=1`, `paytm_payment=1`, `cash_payment=1`, `ai_activation=0`, and `shipping_type=product_wise_shipping`. These are configuration flags, not successful transaction evidence. The target AI page is planned; AI is disabled in the measured live configuration.

The later [read-only configuration snapshot](./18_LIVE_CONFIGURATION_SNAPSHOT.md) adds all 160 table row counts, the 25 payment-method flags, 312 distinct setting names, `homepage_select=nexa`, `header_element=10` and enabled Kazi search/media/global fallback flags. For a source sidebar link and Laravel route reference, use [22_LIVE_MENU_LINKS.md](./22_LIVE_MENU_LINKS.md) and [19_LIVE_ROUTE_DECLARATIONS.md](./19_LIVE_ROUTE_DECLARATIONS.md).

## Feature coverage: live source versus v2 plan

The rows below compare the live domains with the **target specification**, not current implementation. “Broad” means `05_ADMIN_PANEL.md` names the domain but does not yet specify the complete live workflow. Current implemented slices are listed separately in the [completed record](../31_BACKEND_IMPLEMENTATION_PROGRESS.md).

| Live domain | `05_ADMIN_PANEL.md` coverage | Gap to settle before parity sign-off |
| --- | --- | --- |
| Dashboard, roles and shell | Broad | Map each live KPI, permissions, notification, quick-menu and cache action to its v2 data source and permission. Today's order/entry figures need timezone and filter rules. |
| Physical/digital/auction/wholesale/preorder catalog, categories, brands, attributes, reviews | Broad to detailed | Inventory create/edit fields, import/export formats, approval flows, inventory rules and addon-specific screens. Explicitly cover **Size Guide** and preorder delayed final/prepayment queues. Preorder is described in v2 but is not among the 12 activated addon records. |
| Sales, POS, shipping labels and refunds | Broad | Add explicit queues and transitions for **Unpaid Orders**, **Offline Payment Orders**, **Pick-up Point Orders**, **Delayed Final Orders**, **Delayed Prepayment** and **Dispute Refund Requests**. Record payment-status versus delivery-status rules, invoice/label formats, order price adjustments and refund ledger effects. |
| Customers, classifieds and wallet | Broad | Add **Unverified Customers**, **Offline Wallet Recharge** and **Wallet Recharge History** as explicit workflows, with approval and reconciliation rules. |
| Sellers, subscription, commissions and Seller Hub | Broad | Add **Unverified Sellers**, **Seller Rating & Followers** and **Offline Seller Package Payments** to the feature checklist; define verification and payout state changes. |
| Delivery boys/riders | Broad | Check onboarding, assignment, cash collections, payouts and cancellation requests against active addon behavior and permissions. |
| Shipping geography and courier management | Broad, with overbroad future claims | The custom manager has 33 provider cards: Steadfast is the only custom API adapter; Pathao, RedX, Paperfly and the UK/international/aggregator cards are placeholders. The v2 description of all-provider booking, test connection and bulk sync is a **target**, not a live fact. Map booking, status, pickup, return, finance, duplicate prevention and webhook/retry handling before implementation. |
| Kazi sourcing | Broad | Map settings and sourcing order states separately. Live `external_sourcing_orders` has 0 rows, so no production fulfillment path was transaction-tested. |
| Marketing, CMS and site design | Broad | Add explicit checks for **Bulk SMS**, **Custom Visitors**, **Landing Page Setup**, **Top Bar** and **Design Studio**. Popups, Smart Bar, Custom Alert and Custom Sell Alert are partly named; capture their actual fields, triggers and publishing rules. |
| Payments, tax, OTP, affiliate and club points | Broad | Inventory enabled gateways, credential ownership, callback/webhook contracts, offline payment review, settlement and ledger reconciliation. `paytm_payment=1` is a flag, not evidence that payment succeeds. Test each addon workflow before parity claim. |
| Support and communication | Broad | Keep **Product Conversations** and **Product Queries** as distinct queues, with message/response states, seller visibility and notification behavior. |
| Reports and AI | Detailed names only | Verify report inputs, filters, totals, exports and access control. The 10 report views named in the v2 document exist in Laravel source, but report results were not checked. **Prompt Templates** and **Token Usage** need separate AI acceptance criteria; live AI flag is off. |
| Staff, system, settings and media | Broad | Specify **Server status**, maintenance mode, addon manager, languages, uploaded-file permissions, settings audit, and reversible operational actions. `05_ADMIN_PANEL.md` proposes audit logs and AES-GCM encryption; these are v2 requirements, not verified live behaviors. |

## Courier-specific release blockers

The deployed code contains `config/couriers.php`, the Steadfast service adapter, custom courier admin views and order-linked booking routes. Its schema has a unique `courier_shipments.order_id` to limit duplicate order bookings, while a later migration introduces a unique `courier_operations.operation_key`. On production, that later table is missing. With no saved courier integration or shipment, **the new custom manager has no evidence of a live, configured Steadfast booking**. Legacy addon route files (`routes/steadfast.php`, `routes/pathao.php`, `routes/redx.php`) exist in source but are not proof of active integrations.

For v2, courier parity needs at least: credential setup and masking; order-to-parcel field mapping; stable invoice/idempotency key; retry/timeout behavior that checks an existing booking before rebooking; status and return mapping; pickup and finance operations; immutable operation log; admin filtering by today/date/status; and explicit confirmation of what is live versus placeholder. Do not present unsupported provider cards as working APIs.

## Sign-off checklist for the build

1. Create the v2 app and implement each of the 53 proposed route groups with permission-protected UI and API endpoints. Treat route presence as the start of testing, not completion.
2. Convert the gaps above into acceptance cases for every visible live menu workflow. Capture current field names, filters, status transitions, exports and role permissions from an authenticated admin session.
3. Inventory production schema and record counts per financial/order table; define MySQL-to-v2 mapping and reconciliation for orders, payments, wallets, refunds, commissions, riders and couriers.
4. Test live integrations in a safe environment with authorized credentials: gateway callbacks, OTP/SMS, Steadfast booking/status, and sourcing. Record provider responses without exposing secrets or personal data.
5. Compare old and new admin totals for the same timezone/date filters, test duplicate submissions and retries, and sign off per domain before any cutover.

## Source references

- Live deployment and access context: `../../install/HOSTINGER_AGENT_GUIDE.md`; production read-only checks on 2026-12-24.
- Live menu: `../../install/resources/views/backend/inc/admin_sidenav.blade.php`.
- Live admin routes: `../../install/routes/admin.php` and `../../install/app/Providers/RouteServiceProvider.php`.
- Courier code and schema: `../../install/config/couriers.php`, `../../install/app/Services/Couriers/SteadfastCourier.php`, `../../install/database/migrations/2026_12_23_000001_create_courier_management_tables.php`, `../../install/database/migrations/2026_12_23_000002_create_courier_operations_table.php`.
- V2 proposals: `02_BACKEND_API.md`, `03_DATABASE_SCHEMA.md`, `05_ADMIN_PANEL.md`.

