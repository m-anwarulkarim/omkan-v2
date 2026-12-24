# Rider / delivery-boy panel: live behavior and v2 build specification

Checked against `../../install/routes/delivery_boy.php`, `../../install/resources/views/delivery_boys/inc/delivery_boy_sidenav.blade.php`, and the delivery-boy Blade views on 2026-12-24. This is a **specification**; only a v2 rider preview page exists, with no functional rider panel yet. The live `delivery_boy` addon record is marked activated; individual deliveries and payouts were not transaction-tested.

## Access and ownership

- Live rider pages use `user`, `verified`, `unbanned` and `prevent-back-history`; admin management uses `auth`, `admin` and `prevent-back-history`. V2 must check the rider role and assignment on every delivery detail or update, not only route authentication.
- Keep rider identity, phone, profile, verification, ban status and service availability separate from customer or seller roles. A banned/unverified rider must not accept or update a job.
- Sidebar sections in live source: Dashboard, Assigned Delivery, Picked Up Delivery, On The Way Delivery, Completed Delivery, Pending Delivery, Cancelled Delivery, Total Collection, Earnings, Request to Cancel and Manage Profile.

## Feature map

| Proposed v2 page/group | Live source | Required behavior |
| --- | --- | --- |
| `/rider` | `delivery_boys/dashboard.blade.php` | Assigned/open jobs, completed counts, collected cash, earned/payable totals with date/timezone definitions. |
| `/rider/jobs` | `assigned_delivery`, `pending_delivery`, `pickup_delivery`, `on_the_way_delivery`, `completed_delivery`, `cancelled_delivery` views | Status tabs, search/filter, order and address details limited to assigned jobs; show only required customer contact data. |
| `/rider/jobs/[id]` | `order_detail.blade.php`, `OrderController::update_delivery_status` | Order items, pickup/drop-off information, delivery fee/COD, timeline and only valid next status action. |
| `/rider/cancel-requests` | `cancel_request_modal.blade.php`, `cancel_request_list.blade.php` | Request with reason, pending review, admin approve/reject, reassignment and visible decision. |
| `/rider/collections` | `total_collection_list.blade.php` | Cash collected versus handed over to admin, reference and receipt. |
| `/rider/earnings` | `total_earning_list.blade.php` | Fee/commission calculation, paid and unpaid balances, payout history. |
| `/rider/profile` | `profile.blade.php` | Profile and verification fields with restricted edits and admin review. |
| Admin `/admin/riders/*` | `routes/delivery_boy.php` and backend delivery-boy views | Rider CRUD/ban, configuration, cash collection, earnings payment, cancel queue and histories. |

## Delivery and money state contracts

1. Assignment must be atomic. Two riders cannot accept the same available job; reassignment requires an admin action and audit record.
2. Define and enforce legal transitions among assigned, picked up, on the way, completed, cancelled and pending. Store actor, time and reason for every transition. Preserve old status history for support and reconciliation.
3. COD collection and rider earnings are distinct: customer cash collected, cash handed to platform, delivery fee earned and payout paid must each be separate ledger events. Do not infer payment merely from delivery status.
4. A cancellation request does not cancel the order by itself. Admin decision controls reassignment or order transition. Repeated requests/decisions must be idempotent.
5. Rider-visible totals must reconcile with admin collection and payout histories for the same date range and currency.

## Acceptance checklist for later implementation

- Verify actual live rider screen fields and admin configuration with authenticated test access.
- Exercise one assigned job through pickup, transit and completion; verify customer, seller and admin views show consistent status.
- Retry each status update and collection/payout submission; verify no double entry.
- Check unassigned, banned and unverified rider access; check cancellation and reassignment race conditions.

See [09_LIVE_SOURCE_INVENTORY.md](../completed/source-audit/09_LIVE_SOURCE_INVENTORY.md), [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md), and [05_ADMIN_PANEL.md](./05_ADMIN_PANEL.md).

