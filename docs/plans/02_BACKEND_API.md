# 02 — Backend Architecture & API (`omkan-v2`)

> **Language & Framework:** Go + `Chi` Router + **GORM** (`gorm.io/driver/postgres`) + **`db.Raw(...)`** for heavy reports/aggregates
> **Cache & Auth:** Redis + JWT (`access` + `refresh` tokens) + RBAC middleware
> **Pattern:** Feature-Based Modular Monolith (matches `Kazi` conventions)
> **Database Schema:** See [`03_DATABASE_SCHEMA.md`](./03_DATABASE_SCHEMA.md)
> **Status:** Target backend architecture. Selected platform, identity, catalog, cart, order-read, rider, admin and Steadfast routes are implemented in source; see [31_BACKEND_IMPLEMENTATION_PROGRESS.md](../completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md). All other routes below remain plans. The live release has 31 route files and 273 PHP controller files. Route and workflow parity remains unverified.

For source-level implementation planning, see all [1,847 direct route declarations](../completed/source-audit/19_LIVE_ROUTE_DECLARATIONS.md) and the [controller/model/service inventory](../completed/source-audit/21_LIVE_BACKEND_CLASSES.md). These are static source inventories; group prefixes, middleware, addon conditions and actual runtime behavior still need verification.

---

## 1. GORM + `db.Raw(...)` Guidelines
- **Use GORM for standard CRUD:** `Create`, `Updates`, `Preload`, scopes, pagination, and transactions.
- **Use `db.Raw(...)` / `tx.Exec(...)` for:** analytics/earning reports, multi-table search/filter queries, and atomic updates (`FOR UPDATE`).
- **Explicit column tags:** Always put `gorm:"column:..."` on custom scan structs (especially embedded structs).
- **Migrations:** Never use `AutoMigrate` in production. Use sequential SQL files in `database/migrations/` executed by `cmd/migrate`.

---

## 2. Backend Module Layout (`backend/internal/modules/`)
Each module owns `routes.go`, `handler.go`, `service.go`, `repository.go`, `dto.go`, `model.go`, and `*_test.go`:

- `auth` — Register, login, refresh token, logout, OTP verify, Google/Apple/Facebook OAuth + **OAuth token revoke (`google|apple|facebook|twitter`)**, password reset, RBAC guards
- `catalog` — Categories (featured, **hot**, **category-wise commission**), brands, products (`physical|digital|wholesale|auction|preorder|classified`), variants, attributes, colors, units, warranties, size charts, measurement points, custom labels (with seller-access toggle), notes (with seller-access toggle), GST/taxes, **Product/Brand/Category bulk CSV/Excel import & export**, **bulk stock update**, compare, Q&A, reviews, secure digital downloads
- `search` — 3-tier search: exact local catalog → Kazi connected stores API → Kazi global sourcing fallback (text, voice, image) + search logs
- `cart` — Logged-in & guest cart, coupon selection and quote display; calls marketing eligibility and orders/pricing for the authoritative total
- `orders` — Single/multi-seller checkout, order lifecycle, combined orders, invoices (PDF), shipping labels (PDF), tracking, shared `Order Price Adjustment` (`±`)
- `payments` — Adapter registry supporting `cod`, `stripe`, `paypal`, `bkash`, `nagad`, `rocket`, `uddoktapay`, `paytm`, `sslcommerz`, `aamarpay`, `iyzico`, `instamojo`, `razorpay`, `khalti`, `myfatoorah`, `cybersource`, `knet`, `authorizenet`, `mercadopago`, `ngenius`, `payhere`, `paymob`, `payfast`, `phonepe`, `tap`, `toyyibpay`, `voguepay`, `african_pg` (Flutterwave/Paystack), `payku`, `proxypay`, `offline`, `wallet`, and saved `payment_informations`
- `sellers` — Onboarding/KYC, shop profile, **GSTIN update**, commission history, coupons, custom labels, notes, digital products, bulk upload, product queries, reviews, promotional products, size charts, customer↔seller chat, support tickets, Seller Hub (admin notices, requests, promotions, chat), packages/subscriptions, payouts & offline payout methods
- `riders` — Delivery boy onboarding, **ban/unban**, **configuration**, assigned/active/picked-up/on-the-way/completed/cancelled jobs, atomic accept, pickup/delivered sync, cash-in-hand collections, earnings & delivery history, payouts, cancel requests (with admin approval)
- `shipping` — Carriers, carrier weight/price slabs, pickup points, pickup addresses, shipping box sizes, shipping modes (`flat|product_wise|area_wise|carrier_wise`)
- `couriers` — Pluggable adapters for BD (`steadfast`, `pathao`, `redx`), India (`shiprocket`), UK & International (`royal_mail`, `dpd`, `evri`, `dhl`, `fedex`, `ups`, `shippo`) + tracking webhooks
- `refunds` — Refund reasons, customer requests with evidence, seller/admin review, wallet reversal
- `loyalty` — Club points earn/redeem/convert to wallet, wallet ledger
- `affiliate` — Referral links, click logs, stats, commission accrual, withdraw requests, config
- `auction` — Timed auctions, atomic bid increment checks, auto-winner selection
- `preorder` — Pre-order campaigns, deposits, fulfillment lifecycle
- `pos` — Admin & Seller counter checkout, barcode lookup, payment selection and thermal receipt payload; creates the sale through `orders` instead of a second POS order store
- `marketing` — Coupon definitions and eligibility, Flash deals, **Today's Deals**, **homepage sliders**, banners, top banners, **smart bar**, dynamic popups, custom alerts, custom sale alerts, **policy pages**, blogs, newsletters, contacts, **WhatsApp chat widget**, **Facebook Comments**, **analytics/pixel & Facebook Conversions API (CAPI)**, sitemap generator, **Facebook Catalogue sync**, **Google Merchant Center feed**
- `ai` — AI prompts, content/description generation, usage logs, monthly token quota reset
- `notifications` — In-app, WebSocket broadcast channels, email templates, **SMS/OTP adapters (`fast2sms`, `mimo`, `mimsms`, `msegat`, `nexmo`, `sparrow`, `ssl_wireless`, `twilio`, `zender`)** & test sender, FCM push (with dedupe guards & dead-token pruning)
- `sourcing` — External/global sourcing orders via Kazi `/api/v1/ext/*` (zero supplier/cost leak)
- `admin` — Staff/RBAC, global settings, **file storage driver config (local/S3)**, **maintenance mode**, feature toggles (`modules.<name>.enabled`), **scoped media uploads (admin/seller/customer; gallery excludes user/seller/rider avatars)**, languages/translations, currencies, audit logs, reports (in-house sales, seller sales, stock, wishlist, searches, earnings)
- `compat_v2` — Optional `/api/v2/*` adapter matching Active eCommerce Flutter Customer, Seller & Delivery Boy apps

**Single-writer rule:** `orders` owns all web, app and POS order rows; `payments` owns payment attempts/provider references; `loyalty` owns wallet/club-point balances and entries; `marketing` owns coupon definitions; `sellers` owns payout requests while `payments` records disbursement; `notifications` sends messages only after the owning business event commits. The [ownership map](./26_DOMAIN_OWNERSHIP_AND_READINESS.md) lists the other shared domains and deduplication keys.

### Background Jobs / Scheduler (`cmd/worker` — replaces `routes/console.php`)
- Auto-close expired auctions & pick winners
- Monthly AI token quota reset
- Scheduled courier tracking status sync (Steadfast first; add other providers only after a working adapter and credentials exist)
- Sitemap regeneration & Facebook/Google feed sync
- Cleanup expired OTP codes & stale refresh tokens

---

## 3. API Route Map (`/api/v1/*`)

### Public & Storefront
- `GET  /api/v1/health`
- `GET  /api/v1/catalog/{categories,brands,products,products/:slug,flash-deals,auctions,preorders,classified,compare}`
- `POST /api/v1/search` | `/api/v1/search/image` | `/api/v1/search/voice`
- `POST /api/v1/auth/{register,login,otp/send,otp/verify,oauth,refresh,logout}`
- `GET  /api/v1/marketing/{banners,popups,pages/:slug,blogs}` | `GET /sitemap.xml` | `GET /feeds/{facebook,google-merchant}`

### Customer (JWT)
- `GET/POST/DELETE /api/v1/compare/*` | `GET/POST/PATCH/DELETE /api/v1/cart/*`
- `POST /api/v1/orders/quote` | `POST /api/v1/orders` | `GET /api/v1/orders` | `GET /api/v1/orders/:id` | `POST /api/v1/orders/:id/cancel` | `GET /api/v1/orders/:id/invoice`
- `POST /api/v1/orders/:id/adjustments/:adjId/respond` (`approve|reject`)
- `DELETE /api/v1/auth/oauth/:provider` (revoke connected Google/Apple/Facebook/Twitter token)
- `GET/POST /api/v1/account/{addresses,payment-informations,wishlist,follow-sellers,last-viewed,wallet,club-points,packages,classified,downloads}`
- `GET/POST /api/v1/refunds/*` | `/api/v1/tickets/*` | `/api/v1/chat/*` | `/api/v1/queries/*` | `/api/v1/affiliate/*` | `/api/v1/auctions/:id/bid` | `/api/v1/preorders/*`
- `POST /api/v1/sourcing/orders`

### Seller (JWT + `seller`)
- `/api/v1/seller/{dashboard,shop,products,products/bulk,digital,coupons,custom-labels,notes,size-charts,queries,reviews,promotions,orders,invoices,pos,commission-history,payouts,subscriptions,chat,tickets,hub,reports}`
- `POST /api/v1/seller/orders/:id/adjust-price`

### Rider / Delivery Boy (JWT + `rider`)
- `/api/v1/rider/{dashboard,jobs,jobs/:id/accept,jobs/:id/pickup,jobs/:id/deliver,history,collections,earnings,payouts,cancel-requests}`

### Admin (JWT + `admin|super_admin` + RBAC permission)
- `/api/v1/admin/{dashboard,users,roles,staff,sellers,seller-hub,riders,products,categories,brands,attributes,size-charts,warranties,taxes,orders,refunds,refund-reasons,shipping,couriers,payments,marketing,cms,media,languages,currencies,ai,feeds,settings,audit-logs,reports,sourcing-orders}`
- `POST /api/v1/admin/orders/:id/adjust-price` | `POST /api/v1/admin/order-adjustments/:adjId/revert`
- `GET/PATCH /api/v1/admin/modules` (feature toggles replacing Laravel addons)
- `GET/PATCH /api/v1/admin/riders/cancel-requests/:id`

### Standard JSON Envelope
```json
{ "success": true, "message": "OK", "data": {}, "meta": { "page": 1, "limit": 20, "total": 100 } }
```

---

## 4. Mandatory Security & Reliability Rules
1. **Password hashing:** Use a maintained Go implementation of Argon2id or scrypt, constant-time verification, parameter versioning and a password-reset/rehash plan for imported Laravel accounts. Never accept a plaintext fallback.
2. **Encrypted credentials:** Courier, payment, SMS, feed & Kazi API keys stored AES-GCM encrypted (`SETTINGS_ENC_KEY`).
3. **Atomic transactions:** Checkout stock deduction, rider accept (`WHERE status = 'confirmed' AND rider_id IS NULL`), wallet credit/debit, auction bidding, and refunds run inside `db.Transaction`.
4. **Ownership checks:** Customers only access their own data; sellers only manage their own shop/products/orders; riders only access open or assigned jobs.
5. **No sensitive leaks:** Never expose `password_hash`, `credentials_enc`, raw supplier URLs, or internal commissions to customers or sellers.
6. **Feature-toggle middleware:** Disabled module routes return `403 Module disabled` cleanly without deleting code or data.
7. **Global middleware stack:** Maintenance mode guard, banned-user guard (`web` & `app`), `EnsureSystemKey` header check (for `compat_v2` Flutter apps), checkout verification guard, locale/app-language resolver, HTTPS redirect, and optional read-only/demo mode.

