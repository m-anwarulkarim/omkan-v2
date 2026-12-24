# Seller panel: live behavior and v2 build specification

Checked against `../../install/routes/seller.php`, `../../install/resources/views/seller/inc/seller_sidenav.blade.php`, the seller Blade views, and addon route files on 2026-12-24. This is a **specification**; only a v2 seller preview page exists, with no functional seller panel yet. Source routes/views establish available code, not a successful live transaction. The production `seller_subscription`, `auction`, `wholesale`, `pos_system` and `refund_request` addon records are marked activated, but individual screens were not transaction-tested.

## Access, shell and navigation

- Live seller route groups use the `seller`, `verified`, `user` and `prevent-back-history` middleware. V2 must additionally check seller ownership on every object and enforce shop verification/ban state server-side.
- Sidebar search and grouped sections: Dashboard; Product Management; Orders & Sales; POS; Refunds; Marketing & Promotions; Finance; Support & Communication; Content & Design; Settings. Keep current location, unread counts and permission/module visibility coherent.
- Seller profile, shop profile, addresses and uploaded files are separate scopes. A seller may edit only its own shop, products, files, orders, messages and payout details. Impersonation by admin must be audited and visibly labeled.
- V2 route paths below are proposed. They are not current Laravel URLs.

## Feature map

| Proposed v2 page/group | Live source and behavior to carry over | Data and rules to document/test |
| --- | --- | --- |
| `/seller` | Dashboard (`seller/dashboard.blade.php`) | Orders, sales, products, shop status, finance totals; define timezone, status and currency for each card. |
| `/seller/products` and `/seller/products/new` | Physical product list/create/edit, duplicate, draft/publish/featured toggles, bulk delete, category-wise discount, bulk stock update | Shop ownership, admin approval, SKU/variant stock, min quantity, tax, shipping, media, SEO, import/export and bulk-operation outcomes. |
| `/seller/products/digital` | Digital products CRUD and download source | Secure file access only after qualifying payment; preserve file metadata and order entitlement. |
| `/seller/products/wholesale` | Wholesale products and quantity prices (`routes/wholesale.php`) | Non-overlapping quantity tiers, price calculation and checkout consistency. |
| `/seller/products/auction` | Auction products, bids and orders (`routes/auction.php`) | Bid increments, close time, winner, payment state and disabled-module behavior. |
| `/seller/preorders` | Preorder home, products, orders, delayed final and delayed prepayment queues, settings, commission history, queries/conversations (`routes/preorder.php`) | Make this conditional on actual module availability; deposit and remaining-payment states need separate accounting. |
| `/seller/products/import` | Product bulk upload and category/brand template downloads | Row-level validation, dry run, duplicate SKU/slug rules, rollback/report of rejected rows. |
| `/seller/size-charts`, `/seller/labels`, `/seller/notes` | Size chart, custom label and note CRUD and product/category assignment | Seller access toggle, limits, attachment ownership and publication state. |
| `/seller/orders` and `/seller/orders/[id]` | Seller order list/detail, delivery/payment status updates, filtered export and invoice download | Only seller-owned order lines, allowed state transitions, split order semantics, refunds and shipment assignment. No double status update or double capture. |
| `/seller/pos` | POS products/orders/configuration (`routes/pos.php`) | Seller POS activation, cart, stock reservation, payment method and receipt reconciliation. Save the sale once in canonical `orders` with `order_channel='pos'`, scoped to the seller; do not add a second POS order record. |
| `/seller/refunds` | Received refund requests and refund configuration | Evidence, accept/reject, return and wallet/payment settlement; admin override boundary. |
| `/seller/coupons`, `/seller/promotions` | Coupon CRUD and promotional product/flash-sale participation | Seller-specific eligibility, conflict with other discounts, schedule and usage limits. |
| `/seller/reviews`, `/seller/queries`, `/seller/conversations` | Product review detail, product-query reply, customer↔seller conversation | Moderation, reply permissions, unread state, privacy and notification delivery. |
| `/seller/support`, `/seller/hub` | Support tickets and Seller Hub notices, requests, promotions, chats | Ticket ownership and admin response; notices/participation state and message audit. |
| `/seller/finance` | Commission history, payment history, money withdrawal requests, seller packages and package purchase | Distinguish gross sales, platform commission, refunds, net payable, payout requests, approved/paid states and offline payout evidence. |
| `/seller/shop`, `/seller/shop/design`, `/seller/settings` | Shop profile, banner/design, verification application, address, GST/HSN and profile | Approval history, immutable legal identifiers where needed, media ownership and contact/SEO settings. |
| `/seller/media` | Seller uploaded-file library | Scope by uploader/shop; do not expose admin or other shops' files. |

## State and financial contracts

1. A product belongs to one seller shop; publication and approval are separate states. Draft, unpublished, rejected and out-of-stock products must have defined storefront visibility.
2. A customer order can contain multiple sellers. Seller lists, totals, invoices, refunds and shipping actions must use the seller's own order lines while admin sees the combined order.
3. Payment status and delivery status are independent. Seller cannot mark a payment successful without a verified gateway or approved offline/COD workflow.
4. Every stock decrement, coupon redemption, commission accrual, payout request and refund effect needs a stable idempotency key and financial ledger entry. Retrying a request must not repeat the effect.
5. Withdrawal state: requested → reviewed → approved/rejected → paid. Record who changed it, amount, currency, reference and time. Never pay the same request twice.
6. Seller package purchase must track the purchased plan, start/end time, payment reference and entitlement changes, including expiry and refund behavior.

## Acceptance checklist for later implementation

- Reconcile each seller sidebar item against the route/view source and a logged-in live screen; capture field labels, filters, exports and permission/module gates.
- Test one seller with multiple products and one multi-seller order. Compare seller totals with admin totals by the same date range and timezone.
- Test duplicate form submit, gateway callback retry, refund retry, bulk-upload partial failure and payout retry.
- Verify admin impersonation, seller ban/unverify, subscription expiry and disabled addon behavior.

See [09_LIVE_SOURCE_INVENTORY.md](../completed/source-audit/09_LIVE_SOURCE_INVENTORY.md) for exact table/route names, [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md) for shared state rules, and [03_DATABASE_SCHEMA.md](./03_DATABASE_SCHEMA.md) for target entities.

