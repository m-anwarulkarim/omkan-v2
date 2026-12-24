# 05 — Admin Panel (`omkan-v2`)

> **Stack:** Next.js App Router (`src/app/(admin)/admin/`) + `shadcn/ui` + `TanStack Query` + `Zod`
> **API Source:** Go Backend (`/api/v1/admin/*`, see [`02_BACKEND_API.md`](./02_BACKEND_API.md))
> **Access Control:** JWT (`admin` | `super_admin`) + granular RBAC permission middleware (`roles` & `permissions`)
> **Status:** Target design only. The 53 routes below are proposed v2 routes; none is implemented in `omkan-v2` yet. The live Laravel source, sidebar and read-only production data have been compared in [08_ADMIN_LIVE_PARITY.md](../completed/source-audit/08_ADMIN_LIVE_PARITY.md). Its feature gaps and verification limits must be resolved before claiming admin parity.

---

## 1. Admin Shell & Navigation (`src/components/layout/AdminShell.tsx`)
- **Sidebar Navigation:** Searchable collapsible sidebar grouped by domain (`Dashboard`, `Catalog`, `Orders & POS`, `Sellers`, `Riders`, `Customers`, `Shipping & Couriers`, `Kazi Sourcing`, `Marketing & Feeds`, `Support`, `Reports`, `Website & CMS`, `System & Modules`).
- **Sticky Sidebar Footer:** Fixed bottom **`Website | Logout`** action bar (always visible without scrolling, matching `omkan.shop`).
- **Top Header:** Menu quick-search (`Ctrl+K`), Cache/Redis flush trigger, Storefront shortcut, Language switcher, Admin notification bell, and Admin Profile dropdown.
- **UI Standards:** `shadcn/ui` everywhere (`0` native `<select>` elements), **light + dark mode parity**, inline/drawer CRUD forms (`0` heavy nested popups), and every file `< 380` lines.

---

## 2. Executive Dashboard (`/admin`)
- **KPI Cards:** Total Sales, Orders Today, Active Sellers, Active Customers, Pending Seller/Product Approvals, Pending Rider Cancel Requests, Wallet/Payout Liabilities.
- **Charts & Feeds:** Revenue vs Commission trend, Top Categories & Brands, Top Sellers, Low-Stock Products alert, Recent Orders, and AI Token Quota status.

---

## 3. Admin Route & Feature Map (`src/app/(admin)/admin/`)

### A. Catalog & Product Management
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/products` | `product/products/*` | All / In-House / Seller products filter, create/edit physical products, **approve seller products**, toggle `published`, `featured`, `todays_deal`, **bulk stock update**, bulk CSV/Excel import & export |
| `/admin/products/digital` | `product/digital_products/*` | Digital product CRUD, license/file attachment, download limits |
| `/admin/products/auction` | `auction/auction_products/*` | *(`modules.auction.enabled`)* Timed auction CRUD, reserve price, bid history & manual/auto winner view |
| `/admin/products/wholesale` | `wholesale/products/*` | *(`modules.wholesale.enabled`)* Quantity-tiered wholesale pricing CRUD |
| `/admin/products/preorder` | `preorder/backend/*` | *(`modules.preorder.enabled`)* Preorder products, orders, FAQs, queries, reviews, conversations, commission history & settings |
| `/admin/categories` | `product/categories/*`, `category_bulk_upload/`, `category_wise_discount/`, `category_wise_refund/` | Category tree CRUD, toggle `featured` & `hot`, **category-wise discount**, **category-wise refund**, **category-wise commission**, bulk CSV/Excel import |
| `/admin/brands` | `product/brands/*`, `brand_bulk_upload/` | Brand CRUD + bulk CSV/Excel import |
| `/admin/attributes` | `product/attribute/*`, `color/`, `units/`, `warranties/` | Attributes & values, Colors, Units, Warranties CRUD |
| `/admin/size-charts` | `product/sizeCharts/*`, `measurementPoints/` | Size charts, measurement points & category bindings |
| `/admin/labels-notes` | `product/custom_label/*`, `note/*` | Custom labels & checkout/product notes CRUD + **seller-access toggle** |
| `/admin/reviews` | `product/reviews/*` | Moderate, publish/unpublish, and filter product reviews |

### B. Orders, POS, Labels & Refunds
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/orders` | `sales/index.blade.php` | Filter by seller, in-house, pickup point, delivery status, payment status, date range, and order code |
| `/admin/orders/[id]` | `sales/show.blade.php` | Full order breakdown, assign delivery boy, update payment/delivery status, **shared `OrderPriceAdjustPanel` (unlimited `%`, instant apply, `Revert` any adjustment)**, **Admin Price Adjustment Settings**, invoice print & PDF download |
| `/admin/shipping-labels` | `shipping_labels/*` | Generate Standard, Small, Mini, and **Bulk Shipping Labels** |
| `/admin/pos` | `pos/*` | *(`modules.pos.enabled`)* Admin counter POS (barcode/search, cart, customer select, mixed payment, thermal receipt) + POS activation & thermal printer settings; creates one canonical `orders` record with `order_channel='pos'` |
| `/admin/refunds` | `refund_request/*` | *(`modules.refund.enabled`)* Refund requests list (approve/reject + wallet reversal), offline refunds, and **Refund Reasons** CRUD |

### C. Customers & Classifieds
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/customers` | `customer/customers/*` | Customer directory, wallet balance view, ban/unban, login-as/impersonate (audited), delete |
| `/admin/customer-packages` | `customer/customer_packages/*` | Paid customer listing packages CRUD |
| `/admin/classified` | `customer/classified_products/*` | Approve, publish/unpublish, and delete customer C2C products |

### D. Sellers & Seller Hub
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/sellers` | `sellers/*`, `pending_seller` | All & Pending Sellers, approve/ban, create/edit seller, **KYC verification review**, **GSTIN update**, login-as-seller (audited) |
| `/admin/sellers/verification-form` | `sellers/seller_verification_form/*` | Dynamic KYC form builder (text, select, file fields) |
| `/admin/sellers/commissions` | `sellers/seller_commission/*`, `category_wise_commission/`, `seller_based_commission/` | Global, category-wise, and per-seller commission rules + commission history |
| `/admin/sellers/payouts` | `sellers/seller_withdraw_requests/*`, `payment_histories/` | Approve/pay seller withdrawal requests & payout history |
| `/admin/sellers/packages` | Seller subscription views | *(`modules.seller_subscription.enabled`)* Seller subscription plans & payment logs |
| `/admin/seller-hub` | `support/seller_requests/*`, Seller Hub | Admin notices to sellers, seller requests queue, promotional campaigns & seller↔admin chat |

### E. Delivery Boys / Riders (`modules.delivery_boy.enabled`)
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/riders` | `delivery_boys/*` | Rider onboarding/CRUD, **ban/unban**, **delivery boy configuration** (commission vs salary, rules) |
| `/admin/riders/collections` | `delivery_boys_collection_list` | Record & audit cash-in-hand collected from riders |
| `/admin/riders/payouts` | `delivery_boys_payment_list`, `delivery_earning_form` | Record & audit rider earnings payouts |
| `/admin/riders/cancel-requests` | `delivery_boy.cancel-request` | Approve/reject rider job cancellation requests & reassign jobs |

### F. Shipping, Couriers & Kazi Sourcing
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/couriers` | `customization/couriers/*`, `shipping_system/*` | Unified courier manager for **BD (`Steadfast`, `Pathao`, `RedX`)**, **India (`Shiprocket`)**, **UK & International (`Royal Mail`, `DPD`, `Evri`, `DHL`, `FedEx`, `UPS`, `Shippo`)** — encrypted credentials, test connection, shipment creation, bulk sync, tracking logs |
| `/admin/shipping` | `setup_configurations/shipping_configuration/*`, `carriers/`, `pickup/`, `pickup_point/`, `box_size/`, `countries|states|cities|areas|zones/` | Shipping modes (`flat|product_wise|area_wise|carrier_wise`), Carriers & weight/price slabs, Pickup Points, Pickup Addresses, Box Sizes, and full Geo hierarchy (`Countries → States → Cities → Areas → Zones`) |
| `/admin/sourcing` | `customization/sourcing_orders/*`, Kazi API settings | *(`modules.kazi_sourcing.enabled`)* Kazi Base URL, encrypted API key, default country, Tier-3 global fallback toggle, markup `%`, ETA, test connection + **External Sourcing Orders** fulfillment & status sync |

### G. Marketing, Feeds, Analytics & CMS
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/marketing/flash-deals` | `marketing/flash_deals/*` | Timed flash deal campaigns & product discount mapping |
| `/admin/marketing/todays-deal` | `promotion_and_offers/todays_deal/*` | Curated Today's Deal product manager |
| `/admin/marketing/coupons` | `marketing/coupons/*` | Cart/product/welcome coupons CRUD |
| `/admin/marketing/popups-alerts` | `marketing/dynamic_popup/*`, `custom_alert/`, `custom_sale_alert/` | Dynamic popups, cookie/policy alerts, live sale alerts, **Smart Bar** |
| `/admin/marketing/newsletters` | `marketing/newsletters/*`, `subscribers/` | Bulk newsletter sender & subscriber list export |
| `/admin/marketing/feeds` | `gmc/`, `catalogue/`, `marketing_analytics/` | **Google Merchant Center feed**, **Facebook Catalogue sync**, Google Analytics, Facebook Pixel & CAPI settings |
| `/admin/blogs` | `blog_system/*` | Blog posts & categories CRUD |
| `/admin/website` | `website_settings/*` | Appearance, logo/favicon, **7 theme presets**, header/footer/megamenu/all-category/product-details/auth-layout settings, banners & sliders, top banners, **CMS Custom Pages & Page Elements**, Contact Us editor |

### H. Payments, Taxes, OTP/SMS, Affiliate, Club Points & AI
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/payments` | `setup_configurations/payment_method/*` | Configure & toggle **30+ online gateways** + **Offline/Manual Payment Methods** (encrypted credentials) |
| `/admin/taxes` | `setup_configurations/tax/*`, `gst_systems/*` | Tax rules & seller GST settings |
| `/admin/otp-sms` | `otp_systems/*` | *(`modules.otp.enabled`)* Configure **9 SMS/OTP providers**, SMS templates, and test SMS sender |
| `/admin/affiliate` | `affiliate/*` | *(`modules.affiliate.enabled`)* Affiliate config, users, referral logs, payment & withdraw approval |
| `/admin/club-points` | `club_points/*` | *(`modules.club_point.enabled`)* Global/product point rules & user point ledger |
| `/admin/ai` | `setup_configurations/ai_configurations/*` | *(`modules.ai.enabled`)* AI provider keys, prompts, monthly token quota config |

### I. Support, Notifications, Media, Staff & System
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/admin/support` | `support/*`, `chats/` | Support tickets, product queries, customer↔seller chat monitor, contact-us messages & replies |
| `/admin/notifications` | `notification/*`, `email_templates/` | Notification types, email templates, send custom/bulk push & in-app notifications |
| `/admin/media` | `uploaded_files/*` | Central media gallery (**excludes customer/seller/rider profile avatars**), bulk delete, storage usage |
| `/admin/staff` | `staff/staffs/*`, `staff_roles/*` | Staff accounts & RBAC role/permission matrix |
| `/admin/reports` | `reports/*` | **All 10 reports:** In-house Sales, Seller Sales, Stock, Wishlist, User Search, Commission History, Wallet History, Earning & Payout, Google Analytics, AI Token Usage (CSV/Excel export) |
| `/admin/settings` | `setup_configurations/*`, `currencies/`, `languages/` | General/Business settings, Order & Invoice config, Shipping Label config, SMTP, Social Login, File System (Local/S3), WhatsApp/Facebook Chat, Custom Script, Global SEO, Currencies, Languages & UI Translations |
| `/admin/system` | `addons/`, `system/*` | **Module Feature Toggles** (replaces Laravel addons), **Maintenance Mode**, Server Status, Sitemap Generator, Import Demo Data, and **Admin Audit Logs** |

---

## 4. Mandatory Admin Security & Control Rules
1. **Strict RBAC:** Every `/admin/*` UI route and `/api/v1/admin/*` endpoint enforces JWT + specific permission key (not just `is_admin`).
2. **Encrypted Secrets:** Gateway keys, courier tokens, SMS credentials, SMTP passwords, and Kazi API keys are masked in responses (`••••1234`) and stored AES-GCM encrypted.
3. **Full Override + Audit:** Admin can adjust any order price without `%` limits, revert any merchant price change, override courier/rider assignments, and ban/approve users—with **every action logged to `audit_logs`**.
4. **Destructive Action Guards:** Deleting users/products/orders or toggling Maintenance Mode requires explicit confirmation and never leaves orphaned financial ledger records.

---

## 5. Admin workflow and data contracts

The 53 route groups above are a navigation plan. Implement each group with a documented current source route/view, permission, filters, data source, state transition, export and cross-panel acceptance case. The 263 static labels in the deployed sidebar are listed in [16_ADMIN_MENU_INVENTORY.md](../completed/source-audit/16_ADMIN_MENU_INVENTORY.md); conditional labels must be checked with an authenticated admin before claiming live UI parity.

For each live sidebar item, [22_LIVE_MENU_LINKS.md](../completed/source-audit/22_LIVE_MENU_LINKS.md) now records the source `href` and line number. Match that Laravel destination to [19_LIVE_ROUTE_DECLARATIONS.md](../completed/source-audit/19_LIVE_ROUTE_DECLARATIONS.md), then assign the action to the relevant target page group above. A group label or `javascript:void(0)` is not a separate application page.

### Dashboard and daily control

- The date selector defaults to **today in the configured store timezone**. Define inclusive start and exclusive end timestamps once and reuse them in cards, lists and CSV exports.
- Show today's store orders, paid/unpaid orders, new customers/sellers, pending seller/product approvals, refund requests, rider cancellation requests, courier entries and failed bookings as separate counts. A courier entry is not the same as a store order.
- Cards link to filtered lists, with the same count source and status definitions. Show last refresh, loading/error and stale-data states. Admin may change date range and seller/shop scope according to permission.
- Reconcile sales and liabilities against order/payment/refund/wallet/commission ledger totals. Do not sum a multi-seller combined order and its child orders together.

### Orders, payments, refunds and courier

- Order queues must include all, in-house, seller, pickup, unpaid, offline-payment review, delivery status and date filters; retain order code/combined order lookup. Each order detail shows items, owner, payment attempts, adjustments, fulfillment, courier shipment, refund and a chronological audit trail.
- Payment acceptance requires verified gateway reference or approved offline/COD evidence. Refund approval, wallet reversal and seller commission adjustment must share one transaction boundary or a recoverable state machine. Never mark an order paid by changing only a display field.
- Courier booking uses the order-linked Steadfast flow described in [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md). Saved integrations, consignments, uncertain attempts, pickups, returns and finance are distinct records/pages as needed. Placeholder providers remain informational.
- Admin actions on status, price, assignment, return, refund and payout record actor, before/after values, reason and time. Repeated clicks or callbacks must not create a duplicate financial/courier action.

### People, content and settings

- Customer and seller verification/ban, rider assignment, staff roles and impersonation are permission-protected and audited. Impersonation must visibly identify the admin and may not bypass ownership/financial checks.
- Design Studio, landing/top bars, CMS pages, marketing popups, feeds and uploaded media need draft/published state, preview, locale, schedule and rollback where the live feature supports it. Capture the current field set from authenticated screens.
- Settings changes require server-side validation, masked secrets, versioned change history and a safe rollback path. Module toggles hide UI and block API actions consistently while preserving existing data. Account/gateway credentials are never returned in full to the browser.
- Reports share date/seller/status filters and currency semantics with operational lists. Export results must match on-screen totals and respect role-scoped data.

See [08_ADMIN_LIVE_PARITY.md](../completed/source-audit/08_ADMIN_LIVE_PARITY.md) for observed gaps and [14_VERIFICATION_AND_ROLLOUT.md](./14_VERIFICATION_AND_ROLLOUT.md) for evidence required to call a feature complete.

