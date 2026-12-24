# 01 — Modular Folder Structure (`omkan-v2`)

> **Architecture:** Modular Monolith (Feature-Based Modules)
> **Backend:** Go (`Chi` + `GORM` + `db.Raw` + `PostgreSQL` + `Redis` + `JWT`)
> **Frontend:** Next.js App Router (`TypeScript` + `Tailwind CSS` + `shadcn/ui`)
> **Rule:** Every feature lives in its own self-contained module. Route files stay thin; business logic stays inside modules. Keep files small (`< 380` lines) and DRY.

---

## Root Layout

**Implemented foundation layout:** `database/` owns SQL migrations, the generated source manifest, schema-generation tools and reconciliation queries; `backend/` owns Go executables and database access code; `frontend/` owns the web app; `deploy/` owns Nginx; `compose.yaml` orchestrates local services. See [database/README.md](../../database/README.md) and [28_DATABASE_IMPLEMENTATION.md](../completed/28_DATABASE_IMPLEMENTATION.md). The older tree below is a target sketch for later modules, not the current file inventory; SQL migrations are now kept only in the root `database/migrations/` folder.

```text
omkan-v2/
├── docs/                       # Source inventory, target architecture, migration and panel specifications
├── backend/                    # Go modular API server
├── frontend/                   # Next.js App Router web app
├── docker/                     # Dockerfiles, Nginx, local compose configs
├── scripts/                    # Seed, migrate, backup & deploy helpers
├── docker-compose.yml          # Local/VPS orchestration (Postgres, Redis, API, Web)
├── .env.example                # Shared env template (never commit real .env)
└── README.md
```

---

## Backend — Go Modular Pattern (`backend/`)

Each module owns its own `routes.go`, `handler.go`, `service.go`, `repository.go`, `dto.go`, and `*_test.go`. Modules communicate via service interfaces or an internal event bus—never by reaching into another module's SQL queries directly.

```text
backend/
├── cmd/
│   ├── api/main.go             # Wires config, DB, Redis, modules, HTTP server
│   ├── worker/main.go          # Cron & background jobs (auctions, AI quota, courier sync, feeds)
│   ├── migrate/main.go         # Safe SQL migration runner (up/status)
│   └── seed/main.go            # Dev/demo seed data
├── migrations/                 # Sequential SQL migrations (000001_*.up/down.sql)
├── internal/
│   ├── config/                 # Env loader & validation
│   ├── platform/               # Shared infrastructure (db, redis, logger, mailer, sms, storage)
│   ├── middleware/             # Auth JWT, RBAC, CORS, rate-limit, request-id
│   ├── shared/                 # Response envelope, pagination, money/minor-units, errors
│   └── modules/                # Feature modules (1 folder = 1 bounded domain)
│       ├── auth/               # Login, register, OTP, Google/Apple, RBAC roles
│       ├── catalog/            # Categories, brands, products, variants, digital/wholesale
│       ├── search/             # Local search + Kazi Platform API fallback (text/voice/image)
│       ├── cart/               # Cart and guest cart; calls shared pricing/coupon rules
│       ├── orders/             # Checkout, order lifecycle, invoices, price adjustments
│       ├── payments/           # Stripe, PayPal, bKash/Nagad/SSL, Paytm, offline payments
│       ├── sellers/            # Seller shops, verification, commission, subscription, payouts
│       ├── riders/             # Delivery boy jobs, cash collection, earnings, tracking
│       ├── shipping/           # Shipping modes, geography, pickup points, carriers and rates
│       ├── couriers/           # Steadfast adapter; other providers stay disabled until contracted/tested
│       ├── refunds/            # Refund requests, approvals, wallet reversals
│       ├── loyalty/            # Club points and the single wallet ledger
│       ├── affiliate/          # Affiliate links, clicks, commission payouts
│       ├── auction/            # Timed auctions, bidding, auto-winner
│       ├── preorder/           # Pre-order campaigns, deposits, fulfillment
│       ├── pos/                # POS checkout and receipts; orders remain owned by orders/
│       ├── marketing/          # Coupons, deals, banners, popups, newsletters, blogs
│       ├── ai/                 # AI prompts, content generation, token quota logs
│       ├── notifications/      # In-app, WebSocket, email, SMS/OTP, FCM push
│       ├── sourcing/           # External/global sourcing orders (Kazi API)
│       ├── admin/              # Settings, audit logs, staff, reports, addon toggles
│       └── compat_v2/          # Optional /api/v2 adapter for existing Flutter apps
├── go.mod
└── go.sum
```

### Standard Module Anatomy (Example: `internal/modules/orders/`)
```text
orders/
├── routes.go       # Registers HTTP endpoints + middleware
├── handler.go      # Parses HTTP input, calls service, returns JSON
├── service.go      # Business rules, state transitions, events
├── repository.go   # DB queries (scoped strictly to orders tables)
├── dto.go          # Request/response structs & validation
├── model.go        # Domain/table structs
└── service_test.go # Unit tests
```

---

## Frontend — Next.js Modular Pattern (`frontend/`)

`src/app/` holds **thin route shells only**. All UI components, API hooks, types, and validation schemas live inside `src/modules/<feature>/`.

```text
frontend/
├── public/                     # Static icons, logos, manifest
├── src/
│   ├── app/                    # Next.js App Router (thin pages & layouts only)
│   │   ├── (store)/            # Public customer storefront
│   │   │   ├── page.tsx        # Home
│   │   │   ├── search/         # Text / Voice / Image search results
│   │   │   ├── sourcing/       # Global sourcing product details & confirmations
│   │   │   ├── products/[slug]/
│   │   │   ├── digital/[slug]/
│   │   │   ├── categories/
│   │   │   ├── brands/
│   │   │   ├── shops/[slug]/
│   │   │   ├── todays-deal/
│   │   │   ├── flash-deals/
│   │   │   ├── coupons/
│   │   │   ├── auctions/
│   │   │   ├── wholesale/
│   │   │   ├── preorders/
│   │   │   ├── classified/
│   │   │   ├── blogs/
│   │   │   ├── pages/[slug]/
│   │   │   ├── policies/[type]/
│   │   │   ├── contact/
│   │   │   ├── compare/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── orders/track/[id]/
│   │   │   └── account/        # Profile, wishlist, club points, refunds, affiliate
│   │   ├── (auth)/             # Login, register, OTP verify, forgot password
│   │   ├── (seller)/seller/    # Seller panel (products, orders, POS, payouts, plans)
│   │   ├── (rider)/rider/      # Delivery boy panel (jobs, pickups, collections, earnings)
│   │   └── (admin)/admin/      # Admin panel (full platform control + feature toggles)
│   ├── modules/                # Feature modules (UI + API + hooks + types)
│   │   ├── auth/
│   │   ├── catalog/
│   │   ├── search/             # Kazi API media search (camera/gallery/voice) + overlay
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── sellers/
│   │   ├── riders/
│   │   ├── shipping/           # Shipping calculation, carriers and location forms
│   │   ├── couriers/
│   │   ├── payments/
│   │   ├── refunds/
│   │   ├── loyalty/
│   │   ├── affiliate/
│   │   ├── auction/
│   │   ├── preorder/
│   │   ├── pos/
│   │   ├── marketing/
│   │   ├── notifications/
│   │   ├── media/              # Scoped uploads, gallery and signed downloads
│   │   ├── reports/            # Shared report filters, exports and chart views
│   │   ├── ai/
│   │   ├── sourcing/
│   │   └── admin/
│   ├── components/
│   │   ├── ui/                 # Shared shadcn/ui primitives (Button, Input, Select, Switch...)
│   │   └── layout/             # Header, Footer, Sidebars (sticky Website | Logout footer)
│   ├── lib/                    # API client, auth session, currency/i18n, cn(), formatters
│   └── types/                  # Global shared types
├── next.config.ts
├── package.json
└── tsconfig.json
```

### Standard Frontend Module Anatomy (Example: `src/modules/couriers/`)
```text
couriers/
├── api.ts          # Typed fetch helpers calling Go backend
├── types.ts        # TypeScript interfaces
├── schemas.ts      # Zod form validation
├── hooks.ts        # Query/mutation hooks
└── components/     # CourierCard.tsx, ShipmentPanel.tsx, etc.
```

---

## Feature Toggle Pattern (Replacing Laravel Addons)

The target feature flags below require an explicit mapping to the live `addons` row or business setting. Do not infer that a module is implemented or enabled because its folder/flag is listed:
- `modules.affiliate.enabled`
- `modules.auction.enabled`
- `modules.club_point.enabled`
- `modules.offline_payment.enabled`
- `modules.otp.enabled`
- `modules.pos.enabled`
- `modules.refund.enabled`
- `modules.seller_subscription.enabled`
- `modules.wholesale.enabled`
- `modules.delivery_boy.enabled`
- `modules.preorder.enabled`
- `modules.ai.enabled`
- `modules.kazi_sourcing.enabled`
- `modules.customer_app_compat.enabled`
- `modules.paytm.enabled`

Disabling a module hides its UI routes/menus and returns `403 Module disabled` from its Go route group without removing any code or data.

The 12 activated live addon records and their evidence limits are in [08_ADMIN_LIVE_PARITY.md](../completed/source-audit/08_ADMIN_LIVE_PARITY.md). `preorder`, `ai` and `kazi_sourcing` appear above as target modules; their activation must be assessed separately from the live addon records.

## Documentation ownership

`docs/README.md` is the reading order. Keep source facts in `09`/`11` and `18`–`22`, proposed architecture in `01`–`07`, workflows and integration contracts in `10`/`13`, and migration/release gates in `12`/`14`. The open gap register is `23`. When a live fact changes, record its checked date and source; when a target design changes, update every panel/API/data reference to the same entity and status vocabulary.

The [domain ownership and readiness map](./26_DOMAIN_OWNERSHIP_AND_READINESS.md) defines one write owner for orders, POS, coupons, wallet, payouts, courier shipments and notifications. A second panel or module may display that data but must not create a second business record.

