# Frontend and customer account parity checklist

Checked against the matching `install` source on 2026-12-24. `resources/views/frontend` has 247 Blade files, while related affiliate/auction/club-point/preorder/refund/wholesale views sit in separate roots (counts in [09_LIVE_SOURCE_INVENTORY.md](./09_LIVE_SOURCE_INVENTORY.md)). The planned routes and components are in [04_FRONTEND_STORE.md](../../plans/04_FRONTEND_STORE.md). **Only a v2 frontend shell is implemented; live storefront features are not**, and a source view alone is not evidence that a production user can complete the action. See [27_PLATFORM_FOUNDATION.md](../27_PLATFORM_FOUNDATION.md).

The full live source has 1,102 Blade files across 28 view roots. [20_LIVE_VIEW_FILES.md](./20_LIVE_VIEW_FILES.md) includes the additional authentication, header/footer, payment, OTP, email, seller-package and shared partial views that were outside the earlier 10-root inventory. The live layout settings are `homepage_select=nexa`, `header_element=10` and `authentication_layout_select=boxed` at this audit; see [18_LIVE_CONFIGURATION_SNAPSHOT.md](./18_LIVE_CONFIGURATION_SNAPSHOT.md).

## Shell and discovery

| Live source | Proposed target and checks |
| --- | --- |
| `frontend/inc/nav.blade.php`, `footer.blade.php`, `floating_buttons.blade.php` | Preserve header/category navigation, search, language/currency, account/cart/wishlist/compare counts, announcement/top banner, footer/legal links and floating contact/cart controls. Check responsive and keyboard access. |
| `frontend/{classic,metro,reclassic,...}/index.blade.php` and partials | Document the active theme and theme-specific section order before porting. Home modules include featured/new/best-selling products, categories, deals, seller blocks and optional auction/preorder. Admin-configured visibility must be respected. |
| `frontend/product_listing.blade.php`, category/brand/search routes | Preserve URL/query/filter/sort/pagination behavior, including empty result and invalid filter states. Search suggestions, local/connected/global fallback and media input need separate feature flags and data-source labels. |
| `frontend/product_details.blade.php`, digital/auction/wholesale/classified/preorder views | Validate variant price/stock, image/video/media, tax/shipping preview, seller info, size chart, warranty, reviews, Q&A, download entitlement, auction countdown/bid, wholesale tiers and preorder deposit. |

## Cart, checkout and payment

| Step | Source | Target acceptance |
| --- | --- | --- |
| Guest/login cart | `frontend/view_cart.blade.php`, `CartController` | Merge guest cart safely, recheck stock, unit price, variant and promotion; prevent duplicate lines and stale totals. |
| Address and delivery | `checkout.blade.php`, `shipping_info`, `delivery_info`, address views | Separate shipping/billing, saved/default address, country/state/city/area, pickup point/carrier/rate and mobile validation. |
| Quote and pay | `payment_select.blade.php`, gateway views, `OrderController` | Same totals on cart, checkout, gateway and confirmation. Payment status is server-verified; failed/cancelled redirect returns a recoverable order state. |
| Confirmation and tracking | `order_confirmed.blade.php`, `track_order.blade.php`, account order views | Show combined order and seller splits, invoice, timeline, courier ID/status if booked, cancellation/refund eligibility. Never claim a placeholder provider has tracking. |
| Retry | `order_re_payment` gateway views | One outstanding payment intent, same order, unique provider reference and idempotent callback. |

The live source uses `combined_orders`, `orders` and `order_details`; the planned v2 model changes shape. [10_DOMAIN_WORKFLOWS.md](../../plans/10_DOMAIN_WORKFLOWS.md) specifies cross-panel totals and double-entry guards. Exact source statuses and gateway behavior still need authenticated transaction checks.

## Authentication and customer account

| Group | Source evidence | Target acceptance |
| --- | --- | --- |
| Login/register/verification | `routes/web.php`, auth and OTP views/controllers | Email/phone/password, seller/rider entry points, optional OTP/social login, reset, ban/verification gates, session/logout and redirect back to intended action. The precise enabled methods come from settings, not from all available views. |
| Profile and addresses | `frontend/user/profile.blade.php`, address routes | Profile changes, password, email/phone verification, shipping/billing defaults, map coordinates, saved payment information and account deletion. |
| Orders/downloads | `purchase_history*`, `order_details_customer`, `digital_purchase_history` | Correct customer ownership, combined/single order lists, invoice and secure digital entitlement. |
| Wallet/club points | `user/wallet/*`, `club_points/frontend/*` | Ledger, online/offline recharge review, points earn/convert with one financial effect per request. |
| Affiliate/packages/classified | `affiliate/frontend/*`, customer package and customer product views | Conditional module access; referral/payout history, membership periods, classified listing quota and moderation. |
| Communication | `user/conversations/*`, `user/support_ticket/*`, notification view | Distinct seller chat, support ticket and notification streams; unread state and attachment permissions. |
| Refund/review | `refund_request/frontend/*`, review modal | Eligible order line, evidence, reason, status and resulting payment/stock effects. |

## CMS, SEO and marketing

- Preserve public blogs, custom pages, policies, contact page, newsletter, coupon/deal landing pages and seller shop pages. Map existing slugs to redirects when target routes change.
- Capture active theme metadata, title/description/OG fields, canonical URL, sitemap, robots behavior, structured data and localized URL rules before replacing Blade output.
- Dynamic popups, smart bar, custom/sale alerts, Pixel/CAPI, chat/contact widgets and feed output must obey admin toggles and consent rules. Their scripts should not leak API credentials.
- Test an empty catalog, a disabled addon, an unpublished product, a removed seller, a missing media file and an expired sourced product link. Return deliberate empty/404/expired states rather than broken pages.

## UI acceptance matrix

For each route in [04_FRONTEND_STORE.md](../../plans/04_FRONTEND_STORE.md), record: source URL/controller/view, active configuration gate, target page, API endpoint, loading/empty/error/success states, mobile layout, keyboard/screen-reader behavior, SEO metadata, event/analytics behavior and test result. A grouped route can share components, but each live user task must remain reachable. The exact customer sidebar labels are also in [16_ADMIN_MENU_INVENTORY.md](./16_ADMIN_MENU_INVENTORY.md).

Cross-check public and account output with seller/admin/rider totals on the same test order. See [14_VERIFICATION_AND_ROLLOUT.md](../../plans/14_VERIFICATION_AND_ROLLOUT.md).

