# Domain ownership, duplicate prevention and build readiness

Checked: 2026-12-24. This is a **target architecture decision** for `omkan-v2`, based on the live `install` source and the current planning documents. A platform foundation and selected business API slices have been built; most business domains remain unfinished. See [31_BACKEND_IMPLEMENTATION_PROGRESS.md](../completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md). One business fact may appear in several panels, but one domain owns its write and one canonical record. Other panels read through that domain's API or projection.

## Single writer and canonical record

| Business fact | Write owner and canonical target | Other modules/panels | Duplicate guard and acceptance check |
| --- | --- | --- | --- |
| Catalog product, variant and stock | `catalog`: `products`, `product_variants`, stock movements | Admin, seller, store, POS | Stable SKU/variant identity; one stock movement per order/refund event; compare displayed available stock everywhere. |
| Cart and selected coupon | `cart`: cart and cart items | Store, mobile | Upsert by customer/guest and variant; cart is not the accepted order or final price. |
| Coupon definition and usage | `marketing`: coupon rules and a unique redemption per qualifying order; `orders` calls eligibility | Cart, checkout, seller, admin | A retried checkout cannot consume a coupon twice. Preserve both `coupon_usages` and `user_coupons` live semantics during mapping. |
| Final checkout price | `orders` pricing service: immutable quote and order item price snapshots | Cart, store, POS, admin, seller | One quote/submit idempotency key; server recomputes stock, tax, shipping, discount and currency before commit. |
| Customer order, seller split and POS sale | `orders`: checkout group, `orders`, `order_items`; `order_channel` distinguishes web/app/POS | Store, seller, rider, admin, courier, POS | Unique order code and request idempotency key. POS calls `orders`; it **does not** write a separate `pos_orders` business entity. One sale appears once in sales totals. |
| Payment attempt, capture and provider reference | `payments`: payment intent/attempt and settlement ledger | Checkout, order, POS, seller, admin | Unique provider event/reference, amount and currency verification, callback replay returns the stored result. Order paid state is derived from verified settlement. |
| Wallet balance and club-point conversion | `loyalty`: one wallet transaction ledger and point ledger | Checkout, customer, admin, refund | Unique conversion/top-up/refund operation key. Balance equals ledger sum; no second wallet balance writer in `payments`. |
| Seller commission and payout request | `sellers`: commission calculation and request; `payments` owns actual disbursement reference/ledger | Seller and admin | Unique earning source per order line; one paid disbursement per approved request. No separate payable total edited by both domains. |
| Rider job, COD collection and earnings | `riders`: assignment/status and collection/earnings ledger; `payments` owns disbursement | Rider, admin, customer tracking, seller | Atomic assignment; one collection/earning event per job transition; payout reference unique. |
| Refund request and decision | `refunds`: request/state; `payments` owns return of funds; `orders` owns order-line outcome | Customer, seller, admin | One refund operation per approved line/amount; callback/retry does not credit wallet or gateway twice. |
| Carrier/shipping price and geography | `shipping`: modes, rates, pickup points and addresses | Checkout, seller, admin, courier | Quote snapshots the selected rate; no second carrier-rate formula in the UI. |
| Courier shipment and operations | `couriers`: `courier_shipments`, operation log and provider status | Order detail, admin overview, customer tracking | Unique order/provider/invoice or consignment key; uncertain booking is reconciled before retry. Provider status never directly marks an order paid. |
| External sourced product/order | `sourcing`: quote/cache and external sourcing order; conversion into an internal order must be explicit | Search/store, admin, payments | Unique external request/order code and quote snapshot. Do not create both external and normal order as independent sales without a link. |
| Affiliate referral/commission | `affiliate`: attribution and accrual; `payments` owns disbursement | Customer affiliate, admin | Unique conversion source and payout request/reference. |
| Notification and message delivery | `notifications`: delivery attempts, templates and device tokens | All business domains | Consumes committed domain event with unique event/message key. A retry sends or records a message without repeating the order/payment/refund action. |
| Media file and upload metadata | `admin`/shared media service with owner scope | Store, customer, seller, admin | One upload object ID and checksum; links are scoped; deleting a reference does not orphan or expose another owner's file. |
| Global settings and module toggles | `admin`: versioned settings with audit | All modules/panels | One normalized setting key and one current value per scope; toggle changes take effect in UI and API together. |

## Overlap resolved in the docs

1. `03_DATABASE_SCHEMA.md` previously listed both `pos_orders` and `orders.source='pos'`. That would permit two order stores and double sales counting. The target now uses **canonical `orders` and `order_items` with `order_channel='pos'`**. `pos_sessions` is optional register activity, not another sales ledger.
2. Cart, checkout and marketing all mention coupons. The coupon definition and redemption belong to `marketing`; the cart holds only a selection; the `orders` price service applies and snapshots the result once.
3. Payments and loyalty both mention wallet. `loyalty` owns wallet transactions and balance; `payments` owns external settlement attempts and disbursement references. A wallet-paid order links one payment intent to one wallet debit operation.
4. Seller, rider, affiliate and payments all mention payouts. The originating domain owns the **request and entitlement**; `payments` owns the **provider/bank disbursement event**. The shared payout request ID is the deduplication key.
5. Order, rider and courier pages all show delivery status. `orders` owns customer-facing fulfillment state; `riders` and `couriers` own their external/job timelines. Mappings into order state are explicit, audited events, not three independently editable status columns.
6. Frontend, backend and admin documents repeat the same feature names because they describe different surfaces. This is intentional; their writes and state vocabulary must follow the owner table above.

## Two kinds of “duplicate”

**Documentation repetition:** The same feature appears in several panel documents and the crosswalk. That is expected for cross-panel behavior; [README.md](../README.md) identifies each document's role. The exact 160 source tables in [17_TABLE_MIGRATION_CHECKLIST.md](./17_TABLE_MIGRATION_CHECKLIST.md) and the 53 proposed admin route strings in [05_ADMIN_PANEL.md](./05_ADMIN_PANEL.md) have no duplicate names in the current files.

**Business double entry:** No v2 business transactions or migrated live database exist, so there are no v2 orders to inspect for duplicate records. An initial idempotency-key table now exists in the v2 migration, but it is not connected to an order flow. The live `install` database has a single measured order and no custom courier shipments; that small snapshot cannot prove all live flows are duplicate-free. The guards above are **requirements for the build**, followed by duplicate-submit, timeout, callback-replay and reconciliation tests in [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md) and [14_VERIFICATION_AND_ROLLOUT.md](./14_VERIFICATION_AND_ROLLOUT.md).

## End-to-end readiness by layer

| Layer | Documented now | Still required to claim end-to-end completion |
| --- | --- | --- |
| Live source inventory | 31 route files, 1,847 static declarations, 1,102 views, backend classes and sidebar links | Authenticated role-based screen walkthrough; runtime route graph, conditional addon and permission checks. |
| Live data/schema | 160 tables, 1,513 columns, row counts, indexes, foreign keys and collations | Field-by-field target mapping, fresh consistent snapshot, import and financial reconciliation. |
| Target structure and APIs | Go/Next.js modules, proposed API families and single-writer rules | Implemented code, request/response contracts per endpoint, authorization and state tests. |
| Store/customer/admin/seller/rider UI | Page groups and feature checklists | Working pages, real data, responsive/permission checks and same-order cross-panel comparison. |
| Providers and background jobs | Adapter/flag inventory and planned contracts | Configured credentials, authorized sandbox/live transaction, webhook replay, retries and monitoring. |
| Release | Migration and rollback plan | Staging rehearsal, signed-off totals, backup/restore proof and monitored cutover. |

**Decision:** The documentation is a usable starting blueprint for implementation. It is not a complete end-to-end implementation or a certificate that every live feature has been exercised. Keep [23_LIVE_GAP_REGISTER.md](./23_LIVE_GAP_REGISTER.md) open and close items only with recorded evidence.

