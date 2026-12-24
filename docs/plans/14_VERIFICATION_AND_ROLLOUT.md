# Verification, deployment and cutover plan

This is a future v2 rollout plan. The current live `install` app runs on Hostinger. [HOSTINGER_AGENT_GUIDE.md](../../../install/HOSTINGER_AGENT_GUIDE.md) documents its deploy path and exclusions. A v2 platform foundation exists, but no v2 deployment or business feature parity exists; do not run a v2 cutover from this document alone.

Before building each module, use the [single-writer ownership map](./26_DOMAIN_OWNERSHIP_AND_READINESS.md) to prevent duplicate orders, POS sales, wallet entries, coupon redemptions, payouts, courier shipments and notifications. A documented owner is not evidence that a live or v2 transaction has passed replay testing.

## Evidence before claiming parity

For each feature, record four independent checks: (1) live source route/view/controller and condition, (2) live authenticated screen and behavior, (3) v2 API/UI/database implementation, and (4) same-input comparison with signed-off result. A sidebar label or proposed route counts only for (1). Production checks in the 2026-12-24 audit covered source and selected read-only DB state, not authenticated interaction.

| Surface | Minimum comparison |
| --- | --- |
| Public store | Home, search, product variant, cart, checkout, payment failure/retry, order confirmation, account, SEO and mobile viewport. |
| Seller | Product/stock, approval, multi-seller order, POS, refunds, packages, commission, payout and messages. |
| Rider | Assignment, status, cancel/reassign, cash collection and payout. |
| Admin | Every visible menu group, role gate, today's counts, filters, exports, settings, orders, payment/refund, courier and addon toggles. |
| APIs/mobile | Compare route/auth/response contracts used by current customer, seller and delivery-boy apps; include error, pagination and permission cases. |
| Financial | Source/target order, payment, wallet, commission, payout, tax, shipping and refund totals by day/status/currency. |
| Integrations | A safe sandbox/authorized transaction, webhook replay, timeout/retry, invalid credential, rate limit and provider outage. |

## Test data and repeated-action cases

Prepare staging records for guest and registered checkout, two sellers in one cart, one digital item, one wholesale tier, COD and gateway payments, offline review, coupon + club points + wallet, partial refund, seller withdrawal, rider COD collection and payout, courier booking timeout, return request, failed OTP, disabled addon and banned account. For each write operation, send the same request twice and confirm one business effect. Compare admin, customer, seller and rider timelines and totals.

## Build and migration sequence

1. Finish folder ownership and API contracts in `01`–`02`, then field-level schema mappings in `03`, `11` and `12`.
2. Implement identity, catalog, cart, orders and ledger foundations; then seller/rider/admin and enabled addons. Keep placeholders disabled.
3. Run unit tests for state/price calculations, integration contract tests, authorization tests and end-to-end journeys. Avoid tests that only repeat implementation expressions.
4. Import a protected staging snapshot, verify all 160 table decisions and financial aggregates, and compare page records across old/new systems.
5. Rehearse backup, final delta import, maintenance window, DNS/session/cache switch and rollback with measured timings.
6. Before production cutover, sign off app, data and integration evidence; define owner, threshold and rollback trigger for checkout failures, payment mismatches, order count differences and courier duplication.
7. After cutover, compare daily totals and error queues, keep the old system read-only for a defined period, and retain the restore plan until reconciliation closes.

## Documentation acceptance gate

- [ ] Every live route file is inventoried, including addon, mobile, gateway and sourcing routes.
- [ ] Every live DB table has an explicit migration/transform/archive decision and column mapping; no silent omission.
- [ ] Each live menu item is linked to a current workflow, v2 owner, permission and acceptance case.
- [ ] Planned behavior is clearly distinguished from verified current behavior and from an activated/configured/tested integration.
- [ ] Storefront, seller, rider and admin routes have matching backend contracts and cross-panel status rules.
- [ ] Secrets and personal records are absent from docs, examples and test output.
- [ ] Authenticated live screen and provider transaction checks are recorded when authorized access becomes available.

