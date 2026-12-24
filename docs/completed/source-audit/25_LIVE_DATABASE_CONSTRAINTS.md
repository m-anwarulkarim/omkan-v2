# Live MySQL indexes, foreign keys and collations

Checked: 2026-12-24 (Asia/Dhaka) with read-only `information_schema` queries on the production database. This describes **current storage metadata**, not target PostgreSQL constraints. No row values or credentials are included.

The 160 live tables are all InnoDB. The schema has **184 distinct indexes** (152 primary, 15 other unique, 17 nonunique), represented by **194 index-column rows**, and **5 foreign-key column references**. The low FK count means many relationships are enforced by application code or not enforced in the database; verify orphan rows before adding target FKs.

## Collations

| Collation | Tables |
| --- | ---: |
| `latin1_swedish_ci` | 1 |
| `utf32_unicode_ci` | 3 |
| `utf8mb3_general_ci` | 1 |
| `utf8mb3_uca1400_ai_ci` | 5 |
| `utf8mb3_unicode_ci` | 92 |
| `utf8mb4_general_ci` | 39 |
| `utf8mb4_unicode_ci` | 19 |

Tables without a declared primary index: `element_translations`, `follow_sellers`, `frequently_bought_products`, `password_resets`, `payku_payments`, `payku_transactions`, `product_categories`, `user_coupons`. Their row identity and duplicate rules need explicit migration decisions.

The `latin1_swedish_ci` table is `transactions`.

Mixed `utf8mb3`, `utf8mb4`, `utf32` and `latin1` collations can affect sorting, uniqueness and character conversion. Test multilingual strings and unique slugs under the chosen PostgreSQL collation; do not assume a byte-for-byte equivalent.

## Foreign-key references

| Source table | Column | Referenced table | Referenced column | Constraint |
| --- | --- | --- | --- | --- |
| `model_has_permissions` | `permission_id` | `permissions` | `id` | `model_has_permissions_permission_id_foreign` |
| `model_has_roles` | `role_id` | `roles` | `id` | `model_has_roles_role_id_foreign` |
| `payku_payments` | `transaction_id` | `payku_transactions` | `id` | `payku_payments_transaction_id_foreign` |
| `role_has_permissions` | `permission_id` | `permissions` | `id` | `role_has_permissions_permission_id_foreign` |
| `role_has_permissions` | `role_id` | `roles` | `id` | `role_has_permissions_role_id_foreign` |

## All indexes

Columns are shown in index order. A number in parentheses is the source prefix length; it matters when reproducing uniqueness/search behavior. `PRIMARY` is shown separately from other unique indexes.

| Table | Index | Kind | Ordered columns | Index type |
| --- | --- | --- | --- | --- |
| `addons` | `PRIMARY` | primary | `id` | `BTREE` |
| `addresses` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_configs` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_logs` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_options` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_stats` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_users` | `PRIMARY` | primary | `id` | `BTREE` |
| `affiliate_withdraw_requests` | `PRIMARY` | primary | `id` | `BTREE` |
| `ai_prompts` | `PRIMARY` | primary | `id` | `BTREE` |
| `ai_usage_logs` | `ai_usage_logs_created_at_index` | nonunique | `created_at` | `BTREE` |
| `ai_usage_logs` | `ai_usage_logs_user_id_index` | nonunique | `user_id` | `BTREE` |
| `ai_usage_logs` | `PRIMARY` | primary | `id` | `BTREE` |
| `app_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `area_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `areas` | `PRIMARY` | primary | `id` | `BTREE` |
| `attribute_category` | `PRIMARY` | primary | `id` | `BTREE` |
| `attribute_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `attribute_values` | `PRIMARY` | primary | `id` | `BTREE` |
| `attributes` | `PRIMARY` | primary | `id` | `BTREE` |
| `auction_product_bids` | `PRIMARY` | primary | `id` | `BTREE` |
| `blog_categories` | `PRIMARY` | primary | `id` | `BTREE` |
| `blogs` | `PRIMARY` | primary | `id` | `BTREE` |
| `brand_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `brands` | `PRIMARY` | primary | `id` | `BTREE` |
| `business_settings` | `PRIMARY` | primary | `id` | `BTREE` |
| `carrier_range_prices` | `PRIMARY` | primary | `id` | `BTREE` |
| `carrier_ranges` | `PRIMARY` | primary | `id` | `BTREE` |
| `carriers` | `PRIMARY` | primary | `id` | `BTREE` |
| `carts` | `PRIMARY` | primary | `id` | `BTREE` |
| `categories` | `PRIMARY` | primary | `id` | `BTREE` |
| `categories` | `slug` | nonunique | `slug` | `BTREE` |
| `category_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `cities` | `PRIMARY` | primary | `id` | `BTREE` |
| `city_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `club_point_details` | `PRIMARY` | primary | `id` | `BTREE` |
| `club_points` | `PRIMARY` | primary | `id` | `BTREE` |
| `colors` | `PRIMARY` | primary | `id` | `BTREE` |
| `combined_orders` | `PRIMARY` | primary | `id` | `BTREE` |
| `commission_histories` | `PRIMARY` | primary | `id` | `BTREE` |
| `contacts` | `PRIMARY` | primary | `id` | `BTREE` |
| `conversations` | `PRIMARY` | primary | `id` | `BTREE` |
| `countries` | `PRIMARY` | primary | `id` | `BTREE` |
| `coupon_usages` | `PRIMARY` | primary | `id` | `BTREE` |
| `coupons` | `PRIMARY` | primary | `id` | `BTREE` |
| `courier_integrations` | `courier_integrations_provider_unique` | unique | `provider` | `BTREE` |
| `courier_integrations` | `PRIMARY` | primary | `id` | `BTREE` |
| `courier_shipments` | `courier_shipments_order_id_unique` | unique | `order_id` | `BTREE` |
| `courier_shipments` | `courier_shipments_provider_index` | nonunique | `provider` | `BTREE` |
| `courier_shipments` | `PRIMARY` | primary | `id` | `BTREE` |
| `currencies` | `PRIMARY` | primary | `id` | `BTREE` |
| `custom_alerts` | `PRIMARY` | primary | `id` | `BTREE` |
| `custom_label_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `custom_labels` | `PRIMARY` | primary | `id` | `BTREE` |
| `custom_sale_alerts` | `PRIMARY` | primary | `id` | `BTREE` |
| `customer_package_payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `customer_package_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `customer_packages` | `PRIMARY` | primary | `id` | `BTREE` |
| `customer_product_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `customer_products` | `PRIMARY` | primary | `id` | `BTREE` |
| `delivery_boy_collections` | `PRIMARY` | primary | `id` | `BTREE` |
| `delivery_boy_payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `delivery_boys` | `PRIMARY` | primary | `id` | `BTREE` |
| `delivery_histories` | `PRIMARY` | primary | `id` | `BTREE` |
| `dynamic_popups` | `PRIMARY` | primary | `id` | `BTREE` |
| `element_styles` | `PRIMARY` | primary | `id` | `BTREE` |
| `element_types` | `PRIMARY` | primary | `id` | `BTREE` |
| `elements` | `PRIMARY` | primary | `id` | `BTREE` |
| `email_templates` | `PRIMARY` | primary | `id` | `BTREE` |
| `external_sourcing_orders` | `external_sourcing_orders_linked_order_id_index` | nonunique | `linked_order_id` | `BTREE` |
| `external_sourcing_orders` | `external_sourcing_orders_order_code_unique` | unique | `order_code` | `BTREE` |
| `external_sourcing_orders` | `external_sourcing_orders_status_index` | nonunique | `status` | `BTREE` |
| `external_sourcing_orders` | `external_sourcing_orders_user_id_index` | nonunique | `user_id` | `BTREE` |
| `external_sourcing_orders` | `PRIMARY` | primary | `id` | `BTREE` |
| `firebase_notifications` | `PRIMARY` | primary | `id` | `BTREE` |
| `flash_deal_products` | `PRIMARY` | primary | `id` | `BTREE` |
| `flash_deal_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `flash_deals` | `PRIMARY` | primary | `id` | `BTREE` |
| `guest_otp_verifications` | `PRIMARY` | primary | `id` | `BTREE` |
| `home_categories` | `PRIMARY` | primary | `id` | `BTREE` |
| `languages` | `PRIMARY` | primary | `id` | `BTREE` |
| `last_viewed_products` | `PRIMARY` | primary | `id` | `BTREE` |
| `manual_payment_methods` | `PRIMARY` | primary | `id` | `BTREE` |
| `measurement_points` | `PRIMARY` | primary | `id` | `BTREE` |
| `messages` | `PRIMARY` | primary | `id` | `BTREE` |
| `migrations` | `PRIMARY` | primary | `id` | `BTREE` |
| `model_has_permissions` | `model_has_permissions_model_id_model_type_index` | nonunique | `model_id`, `model_type` | `BTREE` |
| `model_has_permissions` | `PRIMARY` | primary | `permission_id`, `model_id`, `model_type` | `BTREE` |
| `model_has_roles` | `model_has_roles_model_id_model_type_index` | nonunique | `model_id`, `model_type` | `BTREE` |
| `model_has_roles` | `PRIMARY` | primary | `role_id`, `model_id`, `model_type` | `BTREE` |
| `note_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `notes` | `PRIMARY` | primary | `id` | `BTREE` |
| `notification_type_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `notification_types` | `PRIMARY` | primary | `id` | `BTREE` |
| `notifications` | `notifications_notifiable_type_notifiable_id_index` | nonunique | `notifiable_type`, `notifiable_id` | `BTREE` |
| `notifications` | `PRIMARY` | primary | `id` | `BTREE` |
| `offline_payout_methods` | `PRIMARY` | primary | `id` | `BTREE` |
| `order_details` | `PRIMARY` | primary | `id` | `BTREE` |
| `orders` | `PRIMARY` | primary | `id` | `BTREE` |
| `otp_configurations` | `PRIMARY` | primary | `id` | `BTREE` |
| `page_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `pages` | `PRIMARY` | primary | `id` | `BTREE` |
| `password_resets` | `password_resets_email_index` | nonunique | `email` | `BTREE` |
| `payku_payments` | `payku_payments_transaction_id_unique` | unique | `transaction_id` | `BTREE` |
| `payku_transactions` | `payku_transactions_id_unique` | unique | `id` | `BTREE` |
| `payku_transactions` | `payku_transactions_order_unique` | unique | `order` | `BTREE` |
| `payment_informations` | `PRIMARY` | primary | `id` | `BTREE` |
| `payment_methods` | `PRIMARY` | primary | `id` | `BTREE` |
| `payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `permissions` | `PRIMARY` | primary | `id` | `BTREE` |
| `personal_access_tokens` | `personal_access_tokens_token_unique` | unique | `token` | `BTREE` |
| `personal_access_tokens` | `personal_access_tokens_tokenable_type_tokenable_id_index` | nonunique | `tokenable_type`, `tokenable_id` | `BTREE` |
| `personal_access_tokens` | `PRIMARY` | primary | `id` | `BTREE` |
| `pickup_addresses` | `PRIMARY` | primary | `id` | `BTREE` |
| `pickup_point_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `pickup_points` | `PRIMARY` | primary | `id` | `BTREE` |
| `product_queries` | `PRIMARY` | primary | `id` | `BTREE` |
| `product_stocks` | `PRIMARY` | primary | `id` | `BTREE` |
| `product_taxes` | `PRIMARY` | primary | `id` | `BTREE` |
| `product_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `products` | `created_at` | nonunique | `created_at` | `BTREE` |
| `products` | `name` | nonunique | `name` | `BTREE` |
| `products` | `PRIMARY` | primary | `id` | `BTREE` |
| `products` | `tags` | nonunique | `tags` (255) | `BTREE` |
| `products` | `unit_price` | nonunique | `unit_price` | `BTREE` |
| `proxypay_payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `refund_reason_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `refund_reasons` | `PRIMARY` | primary | `id` | `BTREE` |
| `refund_requests` | `PRIMARY` | primary | `id` | `BTREE` |
| `refund_requests` | `refund_code` | unique | `refund_code` | `BTREE` |
| `registration_verification_codes` | `email` | unique | `email` | `BTREE` |
| `registration_verification_codes` | `phone` | unique | `phone` | `BTREE` |
| `registration_verification_codes` | `PRIMARY` | primary | `id` | `BTREE` |
| `reviews` | `PRIMARY` | primary | `id` | `BTREE` |
| `role_has_permissions` | `PRIMARY` | primary | `permission_id`, `role_id` | `BTREE` |
| `role_has_permissions` | `role_has_permissions_role_id_foreign` | nonunique | `role_id` | `BTREE` |
| `role_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `roles` | `PRIMARY` | primary | `id` | `BTREE` |
| `roles` | `roles_name_guard_name_unique` | unique | `name`, `guard_name` | `BTREE` |
| `searches` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_conversations` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_messages` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_notice_sellers` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_notices` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_promotion_participate_products` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_promotion_participates` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_promotion_sellers` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_promotions` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_admin_requests` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_categories` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_package_payments` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_package_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_packages` | `PRIMARY` | primary | `id` | `BTREE` |
| `seller_withdraw_requests` | `PRIMARY` | primary | `id` | `BTREE` |
| `sellers` | `PRIMARY` | primary | `id` | `BTREE` |
| `sellers` | `user_id` | unique | `user_id` | `BTREE` |
| `shipping_box_sizes` | `PRIMARY` | primary | `id` | `BTREE` |
| `shipping_systems` | `PRIMARY` | primary | `id` | `BTREE` |
| `shops` | `PRIMARY` | primary | `id` | `BTREE` |
| `size_chart_details` | `PRIMARY` | primary | `id` | `BTREE` |
| `size_charts` | `category_id` | unique | `category_id` | `BTREE` |
| `size_charts` | `PRIMARY` | primary | `id` | `BTREE` |
| `sms_templates` | `PRIMARY` | primary | `id` | `BTREE` |
| `staff` | `PRIMARY` | primary | `id` | `BTREE` |
| `states` | `PRIMARY` | primary | `id` | `BTREE` |
| `subscribers` | `email` | unique | `email` | `BTREE` |
| `subscribers` | `PRIMARY` | primary | `id` | `BTREE` |
| `taxes` | `PRIMARY` | primary | `id` | `BTREE` |
| `ticket_replies` | `PRIMARY` | primary | `id` | `BTREE` |
| `tickets` | `PRIMARY` | primary | `id` | `BTREE` |
| `top_banner_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `top_banners` | `PRIMARY` | primary | `id` | `BTREE` |
| `transactions` | `PRIMARY` | primary | `id` | `BTREE` |
| `translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `units` | `PRIMARY` | primary | `id` | `BTREE` |
| `uploads` | `PRIMARY` | primary | `id` | `BTREE` |
| `users` | `PRIMARY` | primary | `id` | `BTREE` |
| `users` | `users_email_unique` | unique | `email` | `BTREE` |
| `wallets` | `PRIMARY` | primary | `id` | `BTREE` |
| `warranties` | `PRIMARY` | primary | `id` | `BTREE` |
| `warranty_translations` | `PRIMARY` | primary | `id` | `BTREE` |
| `wholesale_prices` | `PRIMARY` | primary | `id` | `BTREE` |
| `wishlists` | `PRIMARY` | primary | `id` | `BTREE` |
| `zones` | `PRIMARY` | primary | `id` | `BTREE` |

## Migration checks

- Retain source index columns in the lossless `legacy` staging schema and record all target unique keys before importing business data.
- Check duplicate values and orphan references before adding new PostgreSQL `UNIQUE` or foreign-key constraints; failures need a reviewed remediation record.
- Compare order codes, payment references, SKU/slug and courier operation keys against proposed idempotency rules. A source index may be missing even when the application expects uniqueness.
- Validate Unicode normalization, case/accent sensitivity and translated slugs after changing collation. Keep old-to-new lookup and redirects.

See [11_LIVE_DATABASE_SCHEMA.md](./11_LIVE_DATABASE_SCHEMA.md) for columns, [17_TABLE_MIGRATION_CHECKLIST.md](../../plans/17_TABLE_MIGRATION_CHECKLIST.md) for every table, and [12_DATA_MIGRATION_PLAN.md](../../plans/12_DATA_MIGRATION_PLAN.md) for import and reconciliation.


