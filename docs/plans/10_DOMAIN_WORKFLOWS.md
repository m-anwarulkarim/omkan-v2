# Domain workflows: current source and v2 acceptance contracts

Checked against the matching `install` release on 2026-12-24. This file describes the flows that the v2 frontend, seller/rider panels, admin panel and Go API must agree on. **V2 behavior below is a proposed acceptance contract**, not a claim that the live Laravel app already enforces every rule. Inspect the cited controllers and perform authenticated tests before freezing exact current-state transitions.

## Product publication and stock

| Step | Actor | State/data | Required acceptance behavior |
| --- | --- | --- | --- |
| Draft/create | Admin or seller | `products`, `product_stocks`, categories, attributes, media | Validate SKU, variant combinations, tax, minimum quantity, shipping and shop ownership. |
| Submit/publish | Seller/admin | Product published and approval flags | Publishing and admin approval are separate; storefront only shows eligible products. Record reviewer and reason for rejection. |
| Price/stock change | Admin/seller, POS, checkout | Variant stock and price | Atomic stock reservation/deduction. Prevent negative stock, stale-price checkout and conflicting bulk update. |
| Sale/return | Checkout/refund | `order_details`, stock ledger | Record original price/tax/discount snapshot. Restock only when refund/return policy says so and only once. |

Special variants include digital downloads, wholesale tiers, auction bids, classified customer products and preorder deposits. Each must have its own eligibility and settlement rules. See `ProductController`, seller product routes, and addon route files in `../../install`.

## Customer checkout to seller orders

Current source: `OrderController::store` creates a `combined_orders` record, then seller-level `orders` and `order_details`; `OrderService` and `OrderController` handle payment/delivery changes. Proposed v2 mapping: checkout group → one or more seller orders → order items. Preserve the original live identifiers for migration and support lookup.

1. **Quote:** Validate current cart lines, variant stock, quantities, shipping address, delivery mode, seller split, taxes, coupon, club points, wallet and currency. Return a short-lived quote ID and breakdown.
2. **Submit:** Use a customer-scoped idempotency key. In one transaction, create the checkout group, seller orders, items, stock effects and payment intent. A second identical request must return the first result.
3. **Payment:** Keep `unpaid`, `pending`, `paid`, `failed` and refunded/partially-refunded concepts distinct. Verify amount, currency, merchant account, provider event ID and signature before marking paid. A callback retry must not book a second payment or accrue commission twice.
4. **Fulfillment:** Separate payment status from seller delivery, rider and courier statuses. Any admin or seller override must record actor, old/new state, reason and time. Do not infer payment success solely from delivery success.
5. **Customer view:** Combined checkout receipt, seller-specific order detail, invoice, tracking, cancellation and refund eligibility must agree with admin and seller views.
6. **Cancellation/refund:** Lock the order and relevant ledger records, check eligibility, reverse stock/discount/points/commission where required, and reconcile gateway refund and wallet credits. Retried requests return the previous outcome.

The current source has `orders.payment_status`, `orders.delivery_status` and corresponding `order_details` values. Document the precise allowed status values from real order records and controllers before implementing the v2 transition table. See `../../install/app/Http/Controllers/OrderController.php` and `../../install/app/Services/OrderService.php`.

## Money, wallet, commissions and payouts

- Maintain a double-entry or otherwise reconcilable ledger with immutable entries for gateway capture, COD, wallet top-up/spend/refund, club point conversion, seller commission and seller/rider/affiliate payout. Never update a balance without a corresponding ledger event.
- Identify one canonical money representation. Live tables include MySQL `double` fields; the v2 target uses integer minor units. Define rounding at every imported amount and record pre/post-conversion totals.
- Offline payment orders and offline wallet recharge require evidence, reviewed/approved/rejected states, actor and time. Approval must be idempotent. Gateway webhooks require signature verification and event-ID dedupe.
- Reconcile per day and currency: order paid total = captured payment total + approved offline/COD adjustments; seller payable = sales − refunds − commission − prior payouts; rider cash in hand = COD collected − handed over.
- Never treat a configured payment flag as proof of live transaction success. `paytm_payment=1` was observed, while individual gateway callbacks were not tested.

## Courier booking and reverse logistics

There are two separate sources in `install`: (1) legacy addon route files for Steadfast, Pathao, RedX and Shiprocket, and (2) `customization/couriers` with a custom Steadfast adapter and 32 placeholder cards. The custom manager's live tables have no saved integration or shipment; `courier_operations` migration is not applied. See [13_INTEGRATION_CONTRACTS.md](./13_INTEGRATION_CONTRACTS.md).

1. Configure credentials per provider/profile, mask secrets, check permission, and verify the integration before allowing booking.
2. From the order detail, derive a stable invoice/reference, recipient, address, phone, COD amount and note. Validate data before calling provider.
3. Create one shipment for one order with a unique order/provider/reference key. On timeout or uncertain response, query by invoice/consignment before retrying creation. Preserve raw error class and safe response metadata.
4. Persist consignment ID, tracking code, provider status, local status, booking actor/time, and operation history. Refresh status without creating another parcel.
5. Pickup and return are separate operations with their own idempotency keys and state machines. Finance pages show provider balance, payments and date-filtered stats without silently changing local order payment state.
6. Admin overview must distinguish **today's store orders**, **today's courier entries**, **all courier entries**, pending/review bookings, failures and duplicates, using the store timezone and visible filter definition.

Steadfast API keys are not present in the measured custom live table. No real parcel booking was tested. Pathao, RedX, Paperfly and UK/international cards in `config/couriers.php` stay labeled “not added” until an adapter, contract, credentials and test evidence exist.

## Seller, rider and support events

- Seller product approval, package purchase, refund decision and payout must be separately auditable, with ownership enforced server-side. See [06_SELLER_PANEL.md](./06_SELLER_PANEL.md).
- Rider assignment, pickup, transit, completion, cancellation request, collection and earnings payout must have atomic status and ledger changes. See [07_RIDER_PANEL.md](./07_RIDER_PANEL.md).
- Product queries, seller conversations, support tickets and preorder conversations are distinct threads. Preserve participants, reply permissions, unread indicators, attachments and message ordering.
- Notification delivery (email, SMS, push and in-app) is downstream of the committed business event. A notification retry must not repeat the financial/order action.

## Search and Kazi sourcing

The custom Kazi code exposes settings, smart search, media search and external sourcing order views/routes. The live `external_sourcing_orders` table has 0 rows. The v2 three-tier fallback (local → connected stores → global sourcing) is a design goal and needs a tested request/response contract, latency limit, supplier data redaction and an explicit order-confirmation state. A search result or supplier quote is not yet a normal `orders` row; document conversion and payment ownership before implementation.

## Cross-panel acceptance cases

| Case | Must agree across |
| --- | --- |
| One checkout creates two seller orders | Customer receipt, admin combined order, each seller list, stock and commission totals |
| Payment callback delivered twice | Payment ledger, order paid status, seller commission and notifications only once |
| Courier booking times out then retries | One shipment, one provider parcel, visible uncertain/reconciled state |
| Rider cancellation approved | Rider queue, admin assignment, order timeline and customer tracking |
| Partial refund | Gateway/wallet, seller payable, stock policy, order line and customer history |
| Midnight in store timezone | Dashboard “today” counts, date filters and exports use identical boundaries |

Exact live route and database inventories: [09_LIVE_SOURCE_INVENTORY.md](../completed/source-audit/09_LIVE_SOURCE_INVENTORY.md), [11_LIVE_DATABASE_SCHEMA.md](../completed/source-audit/11_LIVE_DATABASE_SCHEMA.md).

