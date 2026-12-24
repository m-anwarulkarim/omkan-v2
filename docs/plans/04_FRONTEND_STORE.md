# 04 — Frontend Storefront (`omkan-v2`)

> **Stack:** Next.js App Router (`TypeScript`) + `Tailwind CSS` + `shadcn/ui` + `TanStack Query` + `Zod`
> **API Source:** Go Backend (`/api/v1/*`, see [`02_BACKEND_API.md`](./02_BACKEND_API.md))
> **Folder Pattern:** Thin route shells in `src/app/(store)/` & `src/app/(auth)/`; all UI, hooks, API calls, and types live in `src/modules/<feature>/` (see [`01_FOLDER_STRUCTURE.md`](./01_FOLDER_STRUCTURE.md)).
> **Status:** Target storefront design, not an implemented or screen-by-screen verified frontend. The exact live source inventory is in [09_LIVE_SOURCE_INVENTORY.md](../completed/source-audit/09_LIVE_SOURCE_INVENTORY.md); detailed live-to-target workflows are in [10_DOMAIN_WORKFLOWS.md](./10_DOMAIN_WORKFLOWS.md).

Live settings confirm `homepage_select=nexa`, `header_element=10`, boxed authentication layout and enabled Kazi API/global fallback/image/voice flags at the 2026-12-24 snapshot. These flags do not prove every search or checkout request succeeds. See [18_LIVE_CONFIGURATION_SNAPSHOT.md](../completed/source-audit/18_LIVE_CONFIGURATION_SNAPSHOT.md) and all [1,102 Blade view paths](../completed/source-audit/20_LIVE_VIEW_FILES.md).

---

## 1. Global Shell & Layout Components
Shared across every `(store)` route (`src/components/layout/`):

- **Top Announcement / Smart Bar** — Dismissible promo bar driven by admin `smart_bar` & `top_banner` settings.
- **Header (`StoreHeader`)** — Brand logo, All-Categories mega-dropdown (with nested sub-items), **3-Tier Smart Search Bar** (live instant-suggestion dropdown for products/categories/shops, text, voice, and image search popover), currency switcher, language switcher (with RTL support), compare badge, wishlist badge, cart drawer trigger, notification bell, and user/account menu.
- **Footer (`StoreFooter`)** — Newsletter signup form, policy & quick links, contact info, social icons, mobile app download links, accepted payment gateway badges, and copyright text.
- **Floating Action Rail (`FloatingButtons`)** — Quick WhatsApp chat widget, floating cart shortcut, compare shortcut, and scroll-to-top button.
- **Global Overlays & Widgets** — Dynamic promotional popup modal, custom cookie/policy alert bar, live **custom sale alert** toasts, and optional Facebook Pixel / CAPI page-view + Facebook Comments integration.
- **Theme Engine** — Supports configurable storefront layout presets replacing the 7 live themes (`classic`, `megamart`, `metro`, `minima`, `nexa`, `reclassic`, `thecore`) via design tokens (light + dark mode parity).

---

## 2. Public Storefront Routes (`src/app/(store)/`)

### Home & Discovery
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/` | `{theme}/index.blade.php` | Hero sliders, featured & hot categories, Today's Deals, Flash Deals countdown, Featured / Best-Selling / Newest / In-House / Top Brands / **Last Viewed Products** / Classified / Auction / Preorder / Blog sections |
| `/categories` | `all_category.blade.php` | Full multi-level category tree with icons & product counts |
| `/brands` | `all_brand.blade.php` | A–Z brand directory with logos & links |
| `/products` | `product_listing.blade.php` | Faceted filter sidebar (category/child-category, brand, price range, color, attributes, rating, preorder toggle), sort dropdown (`shadcn Select`), grid/list toggle, pagination |
| `/products/featured` | `featured_products.blade.php` | All featured products |
| `/products/best-selling` | `best_selling.blade.php` | Best-selling catalog |
| `/products/in-house` | `inhouse_products.blade.php` | Admin/in-house store products |
| `/todays-deal` | `todays_deal.blade.php` | Today's Deal curated grid |
| `/flash-deals` | `flash_deal/all_flash_deal_list.blade.php` | Active & upcoming flash deals |
| `/flash-deals/[slug]` | `flash_deal_details.blade.php` | Countdown timer + discounted product grid |
| `/coupons` | `coupons.blade.php` | Claimable platform & seller coupons |
| `/shops` | `shop_listing.blade.php` | All seller shops directory |
| `/shops/[slug]` | `seller_shop*.blade.php` | Shop banner, verified/unverified badge, follow button, top selling, coupons, all shop products |

### Smart Search & Global Sourcing (`modules/search` & `modules/sourcing`)
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/search` | `product_listing.blade.php` + `sourcing/*` | **3-tier fallback:** (1) Exact local match → (2) Kazi connected stores API → (3) Kazi global sourcing fallback. Smooth animated seek overlay while fetching. |
| *(Header popover)* | `sourcing/media_search_controls.blade.php` | Voice search (mic) + Image search with **dual Camera (`Take Photo`) & Gallery upload** popover **portaled to `document.body`** (never clipped by header `overflow`). |
| `/sourcing/products/[id]` | `sourcing/product_details.blade.php` | Customer-safe global product view (images, price with markup, ETA, variants). **Zero supplier URL/cost leak.** |
| `/sourcing/orders/[id]/confirmed` | `sourcing/order_confirmation.blade.php` | External sourcing order confirmation & tracking link |

### Product Detail Pages
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/products/[slug]` | `product_details.blade.php` | **All 10 modular sections:** (1) Image gallery + zoom + lightbox (`image_viewer`) + video, (2) Title, custom labels, warranty, variant/color/size selector, **size chart drawer**, stock & price, wholesale tier table, qty (`minQty` validation), Add to Cart / Buy Now / Wishlist / Compare / Share, product notes, (3) Seller info card + Follow + Message Seller, (4) Rich description & PDF spec, (5) Reviews & ratings (with image lightbox) + verified buyer review form, (6) Product Q&A queries (paginated), (7) Frequently Bought Together bundle, (8) More from this seller, (9) Related products, (10) Top-selling products |
| `/digital/[slug]` | `digital_product_details.blade.php` | Digital product preview, license/file info, instant post-payment download notice |
| `/wholesale` | `wholesale/frontend/*` | Tiered quantity-based wholesale catalog |
| `/auctions` & `/auctions/[slug]` | `auction/frontend/*` | Live timed auctions, countdown, current highest bid, **atomic bid submission form**, bid history |
| `/preorders` & `/preorders/[slug]` | `preorder/frontend/*` | Pre-order campaigns, deposit vs full price, expected release date, preorder Q&A & order form |
| `/classified` & `/classified/[slug]` | `customer_product_*.blade.php` | Customer-listed second-hand/classified products listing & detail with contact reveal |

### Cart, Compare, Checkout & Payments
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/compare` | `view_compare.blade.php` | Side-by-side product attribute, price, warranty & rating comparison + **Reset All** button |
| `/cart` | `view_cart.blade.php` | Grouped by seller, quantity steppers, remove item, stock validation, **quick variant drawer (`selectVariantCanvas`)**, **Added-to-Cart drawer**, **Out-of-Stock & Min-Qty warnings**, **Auction-item cart conflict/remove guard**, subtotal preview, guest-cart merge on login |
| `/checkout` | `checkout.blade.php`, `shipping_info`, `delivery_info`, `payment_select` | Single-flow modular checkout: (1) **Guest shipping form** or saved/new **Shipping & separate Billing address** CRUD + **map pin picker**, (2) Shipping method per seller (`flat|product_wise|area_wise|carrier_wise` + **pickup points** selector with address), (3) Coupon apply/remove + Club Points redeem + Wallet balance toggle, (4) Payment method selector (`cod`, `offline`, `wallet`, saved **`payment_informations`** CRUD, and all enabled online gateways via adapter redirect/inline form) |
| `/orders/[id]/pay` | `order_re_payment` gateway views | Retry / re-pay unpaid online orders + **payment cancelled/failed recovery state** |
| `/orders/[id]/confirmed` | `order_confirmed.blade.php` | Order summary, **invoice print & PDF download**, tracking shortcut |
| `/orders/track/[id]` | `track_order.blade.php` | Public/authenticated 5-step progress tracker, courier tracking number & status, plus **shared `OrderPriceAdjustPanel` with `Approve / Reject` buttons** when a merchant requests a price increase (`pending_approval`) |

> **Guest Action Guards:** Clicking Wishlist, Compare (save), Follow Seller, Review, Message Seller, or Bid while logged out opens a lightweight **inline/drawer login prompt** (`login_modal` equivalent) and returns the user right back to their action after sign-in.

> **Payment Gateway Views Replaced:** Instead of 30+ scattered Blade folders (`authorize_net`, `bkash`, `flutterwave`, `instamojo`, `iyzico`, `mercadopago`, `mpesa`, `payfast`, `payhere`, `razorpay`, `razor_wallet`, `stripe`, `voguepay`, etc.), `modules/payments/` uses **one unified `PaymentRunner` component** backed by `POST /api/v1/payments/:gateway/initiate` (redirect URL, popup SDK, or inline client-secret form).

### Content, Legal & Help Pages
| Route | Replaces Live View | Key Features |
|---|---|---|
| `/blogs` & `/blogs/[slug]` | `blog/listing.blade.php`, `blog/details.blade.php` | Category filter, search, article view, SEO meta |
| `/contact` | `contact_us_page.blade.php` | Contact form (reCAPTCHA protected) + store address/map |
| `/pages/[slug]` | `custom_page.blade.php`, `m_custom_page.blade.php` | CMS pages (supports clean `?embed=1` mode for mobile app webviews) |
| `/policies/[type]` | `policies/*.blade.php` | `terms`, `privacy`, `return`, `seller`, `support` |

---

## 3. Authentication Routes (`src/app/(auth)/`)
Configurable layout preset replacing `boxed`, `focused`, and `free` Blade layouts:

- `/login` — Email or phone + password, social login (`Google`, `Apple`, `Facebook`), optional OTP login tab, Google reCAPTCHA / Turnstile.
- `/register` — Customer registration with optional OTP verification & terms checkbox.
- `/forgot-password` & `/reset-password` — Email or phone OTP reset flow.
- `/verify` — Email/phone verification gate (also triggered by checkout guard).
- `/seller/login` & `/seller/register` — Entry points to the Seller Panel (`06_SELLER_PANEL.md`).
- `/rider/login` — Entry point to the Delivery Boy Panel (`deliveryboy_login.blade.php`, `07_RIDER_PANEL.md`).

---

## 4. Customer Account Portal (`src/app/(store)/account/`)
Protected by JWT (`customer` role) with a clean responsive sidebar (`user_side_nav.blade.php` equivalent):

| Route | Replaces Live View | Key Features |
|---|---|---|
| `/account` | `customer/dashboard.blade.php` | Summary KPIs (cart, wishlist, orders, wallet balance, club points), default address, recent orders |
| `/account/orders` | `purchase_history*.blade.php` | Tabs: All, To Review, Single Orders; status filter & quick reorder |
| `/account/orders/[id]` | `order_details_customer.blade.php` | Full item breakdown, **cancel eligible pending order**, courier tracking, **invoice print & PDF download**, refund request trigger, **price adjustment history & `Approve / Reject` buttons** |
| `/account/preorders` | `preorder/frontend/order/*` | Pre-order status, remaining balance payment, preorder seller chat |
| `/account/downloads` | `digital_purchase_history.blade.php` | Secure signed download links for purchased digital products |
| `/account/wishlist` | `view_wishlist.blade.php` | Saved products with one-click Move to Cart / Remove |
| `/account/followed-sellers` | `customer/followed_sellers.blade.php` | Followed shops with Unfollow & Visit Shop |
| `/account/wallet` | `wallet/index.blade.php` | Balance, transaction ledger, online recharge & offline recharge inline form (receipt upload) |
| `/account/club-points` | `club_points/frontend/*` | *(`modules.club_point.enabled`)* Earned points table & Convert to Wallet action |
| `/account/refunds` | `refund_request/frontend/*` | *(`modules.refund.enabled`)* Submit request (reason + evidence upload) & status history |
| `/account/affiliate` | `affiliate/frontend/*` | *(`modules.affiliate.enabled`)* **Apply for Affiliate form** (for new users), referral link generator, click/conversion stats, **payment history**, **withdraw request history (with admin note viewer)** & **payout settings** |
| `/account/packages` | `customer_packages_lists.blade.php` | Active plan & upgrade checkout for classified posting limits |
| `/account/classified` | `customer/products.blade.php` | Create / edit / delete customer classified products & upload images |
| `/account/messages` & `/account/messages/[id]` | `conversations/*.blade.php` | Real-time customer ↔ seller chat threads (WebSocket + polling fallback), **delete conversation**, image attachment lightbox |
| `/account/tickets` & `/account/tickets/[id]` | `support_ticket/*.blade.php` | Create support tickets with attachments & reply thread |
| `/account/notifications` | `customer/notification/index.blade.php` | Read/unread list, mark-all-read, **OTP alert dismissal**, deep links to orders/adjustments/tickets |
| `/account/profile` | `profile.blade.php` | Name, phone, avatar, **email/phone change with OTP verification**, password change, OAuth connected accounts (**with disconnect/revoke**), **saved Shipping & Billing addresses CRUD** (defaults + lat/lng map pin), saved **`payment_informations`**, and **account deletion with confirmation guard** |

---

## 5. Mandatory UI, Performance & Feature-Toggle Rules
1. **Feature toggles respected:** Disabled modules (`auction`, `wholesale`, `affiliate`, `club_point`, `refund`, `preorder`, `kazi_sourcing`, `otp`) are hidden from navigation, homepage blocks, and account sidebar automatically.
2. **Component standards:** Use `shadcn/ui` primitives everywhere (`0` native `<select>` elements), **light + dark mode parity**, and **inline forms/drawers** instead of heavy nested CRUD modals.
3. **File size & DRY:** Keep every page and component **`< 380` lines**; share `ProductCard`, `PriceDisplay`, `OrderPriceAdjustPanel`, and `PriceAdjustmentHistoryTable` across storefront, seller, and admin.
4. **SEO & Speed:** Server-side rendering (`SSR`/ISR) for Home, Categories, Brands, Products, Shops, Blogs, and CMS pages; dynamic `metadata`, OpenGraph, JSON-LD `Product` / `BreadcrumbList` schema, and Next.js `<Image>` optimization.
5. **Security:** Never embed API keys, supplier URLs, or internal costs in client bundles; sanitize rich HTML descriptions before rendering; verify payment statuses strictly server-side after redirect.

