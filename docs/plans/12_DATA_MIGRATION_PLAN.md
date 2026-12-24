# Data migration plan: live MySQL to proposed v2 PostgreSQL

This is a build checklist, not a completed migration. A generated 160-table staging migration and read-only source importer now exist; see [28_DATABASE_IMPLEMENTATION.md](../completed/28_DATABASE_IMPLEMENTATION.md). No source rows have been imported. Live source: 160 tables and 1,513 columns checked on 2026-12-24. [09_LIVE_SOURCE_INVENTORY.md](../completed/source-audit/09_LIVE_SOURCE_INVENTORY.md) lists every table; [11_LIVE_DATABASE_SCHEMA.md](../completed/source-audit/11_LIVE_DATABASE_SCHEMA.md) lists every current column. [03_DATABASE_SCHEMA.md](./03_DATABASE_SCHEMA.md) is the proposed target model and must not be treated as an exact current schema.

## 1. Freeze a field-level mapping before migrations

For **each of the 160 live tables**, first make a lossless copy into `legacy.<source_table>` staging. [17_TABLE_MIGRATION_CHECKLIST.md](./17_TABLE_MIGRATION_CHECKLIST.md) names all 160 staging targets and column counts. Then complete a final mapping record with: live table and primary key, owner domain, live row count, retention requirement, target entity/field, every column's transform or archive reason, ID/foreign-key transform, null/default behavior, money/time/translation handling, validation query, and rollback source. A table with zero rows still needs a schema and feature decision. Mark one of `migrate`, `transform`, `archive only`, or `not used after verified review`; never silently omit it.

The 2026-12-24 [production snapshot](../completed/source-audit/18_LIVE_CONFIGURATION_SNAPSHOT.md) supplies initial row counts for all 160 tables (80 nonempty and 80 empty). They are planning evidence, not cutover counts. Refresh them inside a consistent backup window and compare each number with the staging import.

Before assigning target keys, read the live [constraint inventory](../completed/source-audit/25_LIVE_DATABASE_CONSTRAINTS.md): 8 tables lack a declared primary index, the schema has only 5 foreign-key column references, and collations differ across tables. A synthetic v2 UUID or new foreign key requires a duplicate/orphan check and a reversible legacy-ID map.

Prioritize these source-to-target groups, then enumerate their columns from the live schema file:

| Sequence | Live tables to reconcile | Main risks and decisions |
| --- | --- | --- |
| 1. System and identity | `users`, `staff`, `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`, `password_resets`, `personal_access_tokens`, `addons`, `business_settings` | Preserve role/permission behavior and account status. Map password hash compatibility or force reset. Do not copy active tokens blindly. Split public settings from secrets. |
| 2. Locations and translations | `countries`, `states`, `cities`, `areas`, `zones`, `languages`, `translations`, `app_translations`, and all 20 `*_translations` tables | Preserve source ID relationships, locale fallback, unique translated slugs and untranslated rows. |
| 3. Catalog and media | `categories`, `brands`, `products`, `product_stocks`, `product_categories`, `attributes`, `attribute_values`, `colors`, `units`, `warranties`, `size_charts`, `size_chart_details`, `measurement_points`, `custom_labels`, `notes`, `uploads` | Variant/SKU uniqueness, stock, media file references, product URLs and translated content. Files need checksum and storage-key mapping. |
| 4. People and shops | `sellers`, `shops`, `seller_categories`, `delivery_boys`, `addresses`, `customer_packages`, `customer_products` | User/shop/rider IDs, verification, ban states and ownership. Avoid duplicate users after merge. |
| 5. Cart and checkout | `carts`, `coupons`, `coupon_usages`, `user_coupons`, `combined_orders`, `orders`, `order_details`, `pickup_points`, `carriers`, `carrier_ranges`, `carrier_range_prices`, `shipping_systems` | Cart staleness, seller order split, order status, exact historical line prices/taxes, shipping snapshots and duplicate order codes. |
| 6. Money and liabilities | `payments`, `payment_methods`, `manual_payment_methods`, `payment_informations`, `payku_payments`, `payku_transactions`, `proxypay_payments`, `wallets`, `transactions`, `commission_histories`, `seller_withdraw_requests`, `seller_package_payments`, `delivery_boy_collections`, `delivery_boy_payments`, `affiliate_payments`, `affiliate_withdraw_requests` | Integer minor-unit conversion, provider reference dedupe, payer/recipient linkage, cash versus paid state, and balance reconciliation. Tokenized payment details require special handling; never export card secrets into docs. |
| 7. Order extensions | `refund_requests`, `refund_reasons`, `auction_product_bids`, `wholesale_prices`, `club_points`, `club_point_details`, `seller_packages`, `customer_package_payments` | Preserve refund decisions, bid order, price tiers, points conversion and entitlement periods. |
| 8. Couriers and sourcing | `courier_integrations`, `courier_shipments`, `external_sourcing_orders` | All three measured at zero rows. Migrate schema intent; do not fabricate shipments. `courier_operations` exists in source migration only and needs a new target ledger. |
| 9. Marketing, CMS and communication | `pages`, `elements`, `element_styles`, `element_types`, `blogs`, `blog_categories`, `flash_deals`, `flash_deal_products`, `top_banners`, `dynamic_popups`, `custom_alerts`, `custom_sale_alerts`, `contacts`, `subscribers`, `conversations`, `messages`, `tickets`, `ticket_replies`, `notifications`, `notification_types`, `email_templates`, `sms_templates`, `firebase_notifications`, `seller_admin_*` | Preserve ordering, schedules, recipient permissions, unread state, published URLs and media references. Treat `seller_admin_*` as multiple concrete tables in the exact inventory. |
| 10. Analytics and residual | `searches`, `last_viewed_products`, `follow_sellers`, `wishlists`, `reviews`, `product_queries`, `affiliate_*`, `ai_prompts`, `ai_usage_logs`, plus every remaining table in the exact inventory | Decide retention, privacy and derived-versus-source-of-truth status. Do not infer data can be dropped because a proposed v2 feature page omits it. |

The groups are a migration order, not a replacement for the 160 individual mapping records. Every table missing from a group remains in scope via the exact inventory.

## 2. Transformation rules to make explicit

- **IDs:** Keep a stable `legacy_table + legacy_id → v2 UUID` map. Import parents before children, validate every foreign key and preserve legacy lookup in admin/support tools.
- **Money:** Identify MySQL `double`, `decimal` and integer amounts from the live column file. Choose currency and minor-unit rounding for each field; compare source and target aggregates to the smallest currency unit. Never use floating-point equality as the reconciliation check.
- **Time:** Record live server/store timezone and source column semantics before converting `timestamp`/`datetime` to UTC `TIMESTAMPTZ`. “Today” reports need the store timezone. Preserve null and zero-date meaning explicitly.
- **JSON/text:** Decode shipping/billing address snapshots and option arrays. Reject malformed rows into a review queue with source ID; do not silently discard content.
- **Translations/slugs:** Preserve all locales and URL redirects. A missing locale should use a documented fallback, not erase source text.
- **Passwords/tokens:** Determine Laravel hash algorithm compatibility. Invalidate or rotate sessions/tokens at cutover; never copy raw secrets or active refresh tokens into planning files.
- **Media:** Copy objects independently of DB rows; validate checksum, MIME type, ACL and referenced file count. Keep the original upload path mapping for rollback.
- **Settings/integrations:** Separate nonsecret feature flags from encrypted provider credentials. Revalidate each provider on staging; do not enable a new adapter because an old setting is nonempty.

## 3. Rehearsal sequence

1. Take a consistent, encrypted production backup and record restore command and retention location outside this repo.
2. Snapshot schema metadata, table counts and financial aggregates. Produce a versioned mapping manifest with owner review for all 160 tables.
3. Create target migrations in dependency order; load a production-like staging copy with protected personal data.
4. Run import in batches with checkpoints. Each batch records source range, target IDs, inserted/updated/rejected counts and a repeatable checksum. Restarting must not duplicate records.
5. Reconcile every table: source rows = imported + intentionally archived + rejected/reviewed rows. Check foreign keys and cross-table balances.
6. Compare old and new admin/customer/seller/rider pages for representative records and all date ranges/status filters. Run integration sandbox tests separately.
7. Rehearse rollback, then repeat the full import with a known delta window before cutover.

## 4. Minimum reconciliation queries and gates

Record source and target results by currency, date and status for: product/variant counts and stock totals; customers/sellers/riders and role memberships; combined orders, seller orders and order items; paid/unpaid/refunded order totals; gateway captures and payment references; wallet balance versus transaction sum; seller commission/payable/payout; rider collections/earnings; refund requests; courier shipments and unique order links; media object references; and published URL/slug redirects. Investigate every mismatch; a percentage tolerance is not acceptable for missing orders or money.

Use stable source IDs for sample-based record comparison, plus full aggregate checks. Cutover requires signed-off totals, open transaction handling, backup/restore proof and a rollback threshold. See [14_VERIFICATION_AND_ROLLOUT.md](./14_VERIFICATION_AND_ROLLOUT.md).

