# 03 — Database Schema (`omkan-v2`)

> **Engine:** PostgreSQL 16 (via Go `GORM` + `db.Raw`)
> **Migrations:** Sequential SQL files in `database/migrations/*.up.sql`, run by `backend/cmd/migrate` (never `AutoMigrate` in production). The current runner is forward-only with checksums; rollback requires a reviewed restore or new corrective migration.
> **Status:** Target domain SQL migrations now cover the documented roles and major business areas, and `legacy` staging covers all **160 live tables**. The final field-by-field source transform and data reconciliation remain open. See [28_DATABASE_IMPLEMENTATION.md](../completed/28_DATABASE_IMPLEMENTATION.md) and [29_TARGET_DATABASE_SCHEMA.md](./29_TARGET_DATABASE_SCHEMA.md).

---

## 1. Global Schema Conventions
- **Primary keys:** `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- **Money:** **`BIGINT` minor units** (e.g. `10500` = `105.00 BDT` / `£105.00`) + `currency VARCHAR(3)`. Never `FLOAT`.
- **Timestamps:** `TIMESTAMPTZ NOT NULL DEFAULT NOW()` (UTC).
- **Soft deletes:** `deleted_at TIMESTAMPTZ NULL` on master records (`users`, `products`, `seller_shops`, `orders`).
- **Translations:** The live schema has 20 domain-specific `*_translations` tables plus `translations` and `app_translations`. Proposed JSONB consolidation must preserve every language row, fallback rule and unique key, with `languages` and `ui_translations` retained for UI strings.
- **Unique constraints & idempotency:** Unique indexes on `order_number`, `payment_reference`, `coupon_code`, `slug`, and `idempotency_key`.
- **Feature toggles:** `system_settings` (`key VARCHAR(120) PRIMARY KEY`, `value JSONB`, `updated_at TIMESTAMPTZ`).

---

## 2. Preliminary Domain Table Map

This grouped design is a starting point. A row saying “Exact match” refers to intended entity purpose, not verified equal columns or keys. Use the exact live inventory to resolve naming differences, cardinality, money precision, nullable fields, and translation storage before writing migrations.

The exact live column names, MySQL types, nullability and key flags for all 160 tables are in [11_LIVE_DATABASE_SCHEMA.md](../completed/source-audit/11_LIVE_DATABASE_SCHEMA.md). Follow the staged mapping and reconciliation process in [12_DATA_MIGRATION_PLAN.md](./12_DATA_MIGRATION_PLAN.md).

Live [index, foreign-key and collation metadata](../completed/source-audit/25_LIVE_DATABASE_CONSTRAINTS.md) matters before creating target constraints: 8 live tables have no declared primary index, only 5 foreign-key column references exist, and `transactions` uses a `latin1` collation. Resolve identity, orphan rows and Unicode behavior explicitly during migration.

The [dated production snapshot](../completed/source-audit/18_LIVE_CONFIGURATION_SNAPSHOT.md) now records a row count for every table: 80 tables contain rows and 80 are empty. Use the [160-table checklist](./17_TABLE_MIGRATION_CHECKLIST.md) to retain those counts as baseline evidence, then take a fresh consistent snapshot before any migration.

For complete source coverage, preserve every table first in a `legacy` staging schema. [17_TABLE_MIGRATION_CHECKLIST.md](./17_TABLE_MIGRATION_CHECKLIST.md) lists all 160 staging destinations. The final normalized PostgreSQL entity/field mapping remains a required design and review task; the grouped table below must not be used as a lossless import specification.

### A. Auth, Users, Roles & Locations
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `users`, `user_addresses`, `oauth_accounts`, `refresh_tokens` | `users`, `addresses`, `personal_access_tokens`, `password_resets` (+ OAuth link/revoke state) |
| `otp_codes` | `otp_configurations`, `guest_otp_verifications`, `registration_verification_codes` |
| `roles`, `permissions`, `role_permissions`, `admin_user_access` | `roles`, `permissions`, `role_has_permissions`, `model_has_roles`, `model_has_permissions`, `staff` |
| `countries`, `states`, `cities`, `areas`, `zones` | `countries`, `states`, `cities`, `areas`, `zones`, `*_translations` |

### B. Customer & Catalog
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `categories`, `brands`, `product_categories` | `categories`, `brands`, `home_categories`, `product_categories` |
| `products`, `product_variants`, `wholesale_prices` | `products`, `product_stocks`, `wholesale_prices` |
| `attributes`, `attribute_values`, `colors`, `units`, `warranties` | `attributes`, `attribute_category`, `attribute_values`, `colors`, `units`, `warranties` |
| `size_charts`, `size_chart_details`, `measurement_points`, `custom_labels`, `notes` | `size_charts`, `size_chart_details`, `measurement_points`, `custom_labels`, `notes` |
| `taxes`, `product_taxes` | `taxes`, `product_taxes` |
| `product_reviews`, `product_queries`, `wishlists`, `follow_sellers`, `last_viewed_products`, `frequently_bought_products` | Live `reviews`, `product_queries`, `wishlists`, `follow_sellers`, `last_viewed_products`, `frequently_bought_products` |
| `customer_packages`, `customer_package_payments`, `customer_products` | Paid customer memberships & C2C classified products |
| `carts`, `cart_items`, `coupons`, `coupon_usages`, `searches` | `carts`, `coupons`, `coupon_usages`, `user_coupons`, `searches` |
| `orders`, `order_items`, `order_status_history`, `order_price_adjustments` | `combined_orders`, `orders`, `order_details` (+ price adjustment audit) |
| `conversations`, `messages`, `tickets`, `ticket_replies` | Customer↔Seller chat & support tickets |
| `wallets`, `wallet_transactions`, `club_point_ledger` | `wallets`, `transactions`, `club_points`, `club_point_details` |
| `refund_reasons`, `refund_requests` | `refund_reasons`, `refund_requests` |

### C. Seller Panel & POS
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `seller_shops`, `seller_categories`, `commission_histories` | `sellers`, `shops`, `seller_categories`, `commission_histories` |
| `seller_packages`, `seller_subscriptions`, `seller_package_payments` | `seller_packages`, `seller_package_payments` |
| `seller_payouts`, `offline_payout_methods` | `seller_withdraw_requests`, `offline_payout_methods` |
| `seller_admin_conversations`, `seller_admin_messages`, `seller_admin_notices`, `seller_admin_requests`, `seller_admin_promotions` | All `seller_admin_*` hub, notice, request & campaign participation tables |
| `pos_sessions` (only if register/session reconciliation is needed); reuse `orders` and `order_items` with `order_channel = 'pos'` | Native POS counter sales share the canonical order and item records. Do **not** create a separate `pos_orders` business table. A POS session may group cash/register activity without duplicating order totals. |

### D. Rider (Delivery Boy) & Shipping / Couriers
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `riders`, `delivery_histories`, `rider_cancel_requests` | `delivery_boys`, `delivery_histories` (+ cancel request audit/approval queue) |
| `rider_collections`, `rider_payouts` | `delivery_boy_collections`, `delivery_boy_payments` |
| `carriers`, `carrier_ranges`, `carrier_range_prices` | Carrier & slab-based shipping rates |
| `pickup_points`, `pickup_addresses`, `shipping_box_sizes`, `shipping_systems` | Exact match |
| `courier_integrations`, `courier_shipments`, `courier_operations` | Live `courier_integrations` and `courier_shipments` are empty. `courier_operations` has a source migration but is absent on live. Only the custom Steadfast adapter exists in current source; UK/international providers are placeholders. |

### E. Payments, Affiliate, Auction & Kazi Sourcing
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `payments`, `payment_methods`, `offline_payment_proofs`, `payment_informations` | `payments`, `payment_methods`, `manual_payment_methods`, `payment_informations`, `payku_*`, `proxypay_payments` |
| `affiliate_profiles`, `affiliate_links`, `affiliate_logs`, `affiliate_stats`, `affiliate_payouts` | All `affiliate_*` tables |
| `auctions`, `auction_bids` | Auction products + `auction_product_bids` |
| `preorders`, `preorder_orders`, `preorder_conversations` | Pre-order campaigns, deposits/balances, fulfillment & preorder Q&A/chat |
| `external_sourcing_orders` | Kazi Platform API (`/api/v1/ext/*`) sourcing orders |

### F. Marketing, CMS, Notifications, Media, AI & System
| `omkan-v2` Table(s) | Replaces Live `omkan.shop` Table(s) |
|---|---|
| `flash_deals`, `flash_deal_products`, `banners`, `top_banners`, `dynamic_popups`, `custom_alerts`, `custom_sale_alerts` | Exact match |
| `pages`, `page_elements`, `blogs`, `blog_categories`, `subscribers`, `contacts` | `pages`, `elements`, `element_styles`, `element_types`, `blogs`, `blog_categories`, `subscribers`, `contacts` |
| `notifications`, `notification_types`, `device_tokens`, `email_templates`, `sms_templates` | `notifications`, `notification_types`, `firebase_notifications`, `email_templates`, `sms_templates` |
| `media_uploads` | `uploads` (product/category/banner library — excludes user/seller/rider profile avatars) |
| `languages`, `ui_translations`, `currencies` | `languages`, `translations`, `app_translations`, `currencies` |
| `ai_prompts`, `ai_usage_logs` | Exact match |
| `system_settings`, `audit_logs` | `business_settings`, `addons` (converted to feature toggles), admin audit log |

---

## 3. Core Indexing Strategy
- `products`: `(is_published, is_approved, category_id)`, `(seller_id)`, `GIN` full-text index on `name` + `tags`.
- `orders`: `(user_id, created_at DESC)`, `(seller_id, status)`, `(rider_id, status)`, `(checkout_group_id)`.
- `order_items`: `(order_id)`, `(product_id)`.
- `wallet_transactions` / `club_point_ledger`: `(wallet_id / user_id, created_at DESC)`.
- `notifications`: `(user_id, is_read, created_at DESC)`.
- `audit_logs`: `(entity_type, entity_id, created_at DESC)`.

---

## 4. Partitioning & Data Safety Notes
- If `orders`, `payments`, or `rider_earnings` grow large and use monthly range partitioning, always create a **`DEFAULT` partition** (`CREATE TABLE ..._default PARTITION OF ... DEFAULT`) so future inserts never fail.
- Never place hard foreign keys directly onto partitioned parent tables unless the referenced key includes the partition column.

