# Every live table: migration staging checklist

Checked against the live database on 2026-12-24. This records **all 160 source tables**, their 1,513 column definitions collectively, their live row counts at audit time, and a first staging destination. The `legacy` staging migration and import CLI now exist; they have not been run against live data. It is a coverage checklist, not a claim that final v2 entity mapping or data import is complete. Source column details are in [11_LIVE_DATABASE_SCHEMA.md](../completed/source-audit/11_LIVE_DATABASE_SCHEMA.md) and implementation status in [28_DATABASE_IMPLEMENTATION.md](../completed/28_DATABASE_IMPLEMENTATION.md).

## Step-by-step rule for every row

1. Create `legacy.<source_table>` in staging with a lossless representation of every source column; record original MySQL type, null/default and primary key. Preserve source IDs.
2. Import all source rows with a repeatable batch/checkpoint. Capture source row count, imported count and checksum. A zero-row table still gets a schema decision.
3. Map each field into the target entities in [03_DATABASE_SCHEMA.md](./03_DATABASE_SCHEMA.md). Explicitly mark unused fields as archived with an approved reason; keep the staged source for rollback.
4. Reconcile records, relationships and money across panels and sign off the table. Only then mark its final map complete. The target entity cannot safely be guessed from a table name alone.

| # | Live source | Columns | Live rows | Lossless staging target | Final field map / reconciliation |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | `addons` | 9 | 12 | `legacy.addons` | Pending final field map and reconciliation |
| 2 | `addresses` | 15 | 2 | `legacy.addresses` | Pending final field map and reconciliation |
| 3 | `affiliate_configs` | 5 | 2 | `legacy.affiliate_configs` | Pending final field map and reconciliation |
| 4 | `affiliate_logs` | 11 | 0 | `legacy.affiliate_logs` | Pending final field map and reconciliation |
| 5 | `affiliate_options` | 7 | 3 | `legacy.affiliate_options` | Pending final field map and reconciliation |
| 6 | `affiliate_payments` | 7 | 1 | `legacy.affiliate_payments` | Pending final field map and reconciliation |
| 7 | `affiliate_stats` | 8 | 0 | `legacy.affiliate_stats` | Pending final field map and reconciliation |
| 8 | `affiliate_users` | 9 | 1 | `legacy.affiliate_users` | Pending final field map and reconciliation |
| 9 | `affiliate_withdraw_requests` | 6 | 0 | `legacy.affiliate_withdraw_requests` | Pending final field map and reconciliation |
| 10 | `ai_prompts` | 5 | 1 | `legacy.ai_prompts` | Pending final field map and reconciliation |
| 11 | `ai_usage_logs` | 8 | 0 | `legacy.ai_usage_logs` | Pending final field map and reconciliation |
| 12 | `app_translations` | 6 | 3620 | `legacy.app_translations` | Pending final field map and reconciliation |
| 13 | `area_translations` | 6 | 0 | `legacy.area_translations` | Pending final field map and reconciliation |
| 14 | `areas` | 8 | 0 | `legacy.areas` | Pending final field map and reconciliation |
| 15 | `attribute_category` | 5 | 0 | `legacy.attribute_category` | Pending final field map and reconciliation |
| 16 | `attribute_translations` | 6 | 12 | `legacy.attribute_translations` | Pending final field map and reconciliation |
| 17 | `attribute_values` | 6 | 91 | `legacy.attribute_values` | Pending final field map and reconciliation |
| 18 | `attributes` | 4 | 12 | `legacy.attributes` | Pending final field map and reconciliation |
| 19 | `auction_product_bids` | 6 | 0 | `legacy.auction_product_bids` | Pending final field map and reconciliation |
| 20 | `blog_categories` | 6 | 1 | `legacy.blog_categories` | Pending final field map and reconciliation |
| 21 | `blogs` | 18 | 1 | `legacy.blogs` | Pending final field map and reconciliation |
| 22 | `brand_translations` | 6 | 21 | `legacy.brand_translations` | Pending final field map and reconciliation |
| 23 | `brands` | 10 | 23 | `legacy.brands` | Pending final field map and reconciliation |
| 24 | `business_settings` | 6 | 319 | `legacy.business_settings` | Pending final field map and reconciliation |
| 25 | `carrier_range_prices` | 7 | 0 | `legacy.carrier_range_prices` | Pending final field map and reconciliation |
| 26 | `carrier_ranges` | 7 | 0 | `legacy.carrier_ranges` | Pending final field map and reconciliation |
| 27 | `carriers` | 8 | 0 | `legacy.carriers` | Pending final field map and reconciliation |
| 28 | `carts` | 22 | 0 | `legacy.carts` | Pending final field map and reconciliation |
| 29 | `categories` | 23 | 141 | `legacy.categories` | Pending final field map and reconciliation |
| 30 | `category_translations` | 6 | 112 | `legacy.category_translations` | Pending final field map and reconciliation |
| 31 | `cities` | 9 | 47940 | `legacy.cities` | Pending final field map and reconciliation |
| 32 | `city_translations` | 6 | 0 | `legacy.city_translations` | Pending final field map and reconciliation |
| 33 | `club_point_details` | 9 | 0 | `legacy.club_point_details` | Pending final field map and reconciliation |
| 34 | `club_points` | 7 | 0 | `legacy.club_points` | Pending final field map and reconciliation |
| 35 | `colors` | 5 | 143 | `legacy.colors` | Pending final field map and reconciliation |
| 36 | `combined_orders` | 6 | 1 | `legacy.combined_orders` | Pending final field map and reconciliation |
| 37 | `commission_histories` | 8 | 0 | `legacy.commission_histories` | Pending final field map and reconciliation |
| 38 | `contacts` | 9 | 0 | `legacy.contacts` | Pending final field map and reconciliation |
| 39 | `conversations` | 8 | 0 | `legacy.conversations` | Pending final field map and reconciliation |
| 40 | `countries` | 8 | 246 | `legacy.countries` | Pending final field map and reconciliation |
| 41 | `coupon_usages` | 5 | 0 | `legacy.coupon_usages` | Pending final field map and reconciliation |
| 42 | `coupons` | 12 | 0 | `legacy.coupons` | Pending final field map and reconciliation |
| 43 | `courier_integrations` | 6 | 0 | `legacy.courier_integrations` | Pending final field map and reconciliation |
| 44 | `courier_shipments` | 12 | 0 | `legacy.courier_shipments` | Pending final field map and reconciliation |
| 45 | `currencies` | 8 | 26 | `legacy.currencies` | Pending final field map and reconciliation |
| 46 | `custom_alerts` | 11 | 3 | `legacy.custom_alerts` | Pending final field map and reconciliation |
| 47 | `custom_label_translations` | 6 | 4 | `legacy.custom_label_translations` | Pending final field map and reconciliation |
| 48 | `custom_labels` | 9 | 4 | `legacy.custom_labels` | Pending final field map and reconciliation |
| 49 | `custom_sale_alerts` | 4 | 0 | `legacy.custom_sale_alerts` | Pending final field map and reconciliation |
| 50 | `customer_package_payments` | 11 | 0 | `legacy.customer_package_payments` | Pending final field map and reconciliation |
| 51 | `customer_package_translations` | 6 | 0 | `legacy.customer_package_translations` | Pending final field map and reconciliation |
| 52 | `customer_packages` | 7 | 0 | `legacy.customer_packages` | Pending final field map and reconciliation |
| 53 | `customer_product_translations` | 8 | 0 | `legacy.customer_product_translations` | Pending final field map and reconciliation |
| 54 | `customer_products` | 27 | 0 | `legacy.customer_products` | Pending final field map and reconciliation |
| 55 | `delivery_boy_collections` | 5 | 0 | `legacy.delivery_boy_collections` | Pending final field map and reconciliation |
| 56 | `delivery_boy_payments` | 5 | 0 | `legacy.delivery_boy_payments` | Pending final field map and reconciliation |
| 57 | `delivery_boys` | 8 | 0 | `legacy.delivery_boys` | Pending final field map and reconciliation |
| 58 | `delivery_histories` | 9 | 0 | `legacy.delivery_histories` | Pending final field map and reconciliation |
| 59 | `dynamic_popups` | 12 | 2 | `legacy.dynamic_popups` | Pending final field map and reconciliation |
| 60 | `element_styles` | 6 | 42 | `legacy.element_styles` | Pending final field map and reconciliation |
| 61 | `element_translations` | 6 | 0 | `legacy.element_translations` | Pending final field map and reconciliation |
| 62 | `element_types` | 6 | 16 | `legacy.element_types` | Pending final field map and reconciliation |
| 63 | `elements` | 4 | 4 | `legacy.elements` | Pending final field map and reconciliation |
| 64 | `email_templates` | 12 | 68 | `legacy.email_templates` | Pending final field map and reconciliation |
| 65 | `external_sourcing_orders` | 25 | 0 | `legacy.external_sourcing_orders` | Pending final field map and reconciliation |
| 66 | `firebase_notifications` | 9 | 0 | `legacy.firebase_notifications` | Pending final field map and reconciliation |
| 67 | `flash_deal_products` | 7 | 19 | `legacy.flash_deal_products` | Pending final field map and reconciliation |
| 68 | `flash_deal_translations` | 6 | 4 | `legacy.flash_deal_translations` | Pending final field map and reconciliation |
| 69 | `flash_deals` | 12 | 4 | `legacy.flash_deals` | Pending final field map and reconciliation |
| 70 | `follow_sellers` | 2 | 0 | `legacy.follow_sellers` | Pending final field map and reconciliation |
| 71 | `frequently_bought_products` | 3 | 0 | `legacy.frequently_bought_products` | Pending final field map and reconciliation |
| 72 | `guest_otp_verifications` | 7 | 0 | `legacy.guest_otp_verifications` | Pending final field map and reconciliation |
| 73 | `home_categories` | 6 | 2 | `legacy.home_categories` | Pending final field map and reconciliation |
| 74 | `languages` | 8 | 3 | `legacy.languages` | Pending final field map and reconciliation |
| 75 | `last_viewed_products` | 5 | 5 | `legacy.last_viewed_products` | Pending final field map and reconciliation |
| 76 | `manual_payment_methods` | 8 | 0 | `legacy.manual_payment_methods` | Pending final field map and reconciliation |
| 77 | `measurement_points` | 4 | 13 | `legacy.measurement_points` | Pending final field map and reconciliation |
| 78 | `messages` | 6 | 0 | `legacy.messages` | Pending final field map and reconciliation |
| 79 | `migrations` | 3 | 4 | `legacy.migrations` | Pending final field map and reconciliation |
| 80 | `model_has_permissions` | 3 | 0 | `legacy.model_has_permissions` | Pending final field map and reconciliation |
| 81 | `model_has_roles` | 3 | 2 | `legacy.model_has_roles` | Pending final field map and reconciliation |
| 82 | `note_translations` | 6 | 4 | `legacy.note_translations` | Pending final field map and reconciliation |
| 83 | `notes` | 7 | 4 | `legacy.notes` | Pending final field map and reconciliation |
| 84 | `notification_type_translations` | 7 | 0 | `legacy.notification_type_translations` | Pending final field map and reconciliation |
| 85 | `notification_types` | 10 | 30 | `legacy.notification_types` | Pending final field map and reconciliation |
| 86 | `notifications` | 9 | 9 | `legacy.notifications` | Pending final field map and reconciliation |
| 87 | `offline_payout_methods` | 6 | 0 | `legacy.offline_payout_methods` | Pending final field map and reconciliation |
| 88 | `order_details` | 23 | 1 | `legacy.order_details` | Pending final field map and reconciliation |
| 89 | `orders` | 64 | 1 | `legacy.orders` | Pending final field map and reconciliation |
| 90 | `otp_configurations` | 5 | 9 | `legacy.otp_configurations` | Pending final field map and reconciliation |
| 91 | `page_translations` | 7 | 0 | `legacy.page_translations` | Pending final field map and reconciliation |
| 92 | `pages` | 11 | 10 | `legacy.pages` | Pending final field map and reconciliation |
| 93 | `password_resets` | 3 | 0 | `legacy.password_resets` | Pending final field map and reconciliation |
| 94 | `payku_payments` | 15 | 0 | `legacy.payku_payments` | Pending final field map and reconciliation |
| 95 | `payku_transactions` | 10 | 0 | `legacy.payku_transactions` | Pending final field map and reconciliation |
| 96 | `payment_informations` | 12 | 0 | `legacy.payment_informations` | Pending final field map and reconciliation |
| 97 | `payment_methods` | 6 | 25 | `legacy.payment_methods` | Pending final field map and reconciliation |
| 98 | `payments` | 8 | 0 | `legacy.payments` | Pending final field map and reconciliation |
| 99 | `permissions` | 6 | 360 | `legacy.permissions` | Pending final field map and reconciliation |
| 100 | `personal_access_tokens` | 10 | 5 | `legacy.personal_access_tokens` | Pending final field map and reconciliation |
| 101 | `pickup_addresses` | 8 | 0 | `legacy.pickup_addresses` | Pending final field map and reconciliation |
| 102 | `pickup_point_translations` | 7 | 0 | `legacy.pickup_point_translations` | Pending final field map and reconciliation |
| 103 | `pickup_points` | 9 | 0 | `legacy.pickup_points` | Pending final field map and reconciliation |
| 104 | `product_categories` | 2 | 106 | `legacy.product_categories` | Pending final field map and reconciliation |
| 105 | `product_queries` | 8 | 0 | `legacy.product_queries` | Pending final field map and reconciliation |
| 106 | `product_stocks` | 9 | 24 | `legacy.product_stocks` | Pending final field map and reconciliation |
| 107 | `product_taxes` | 7 | 24 | `legacy.product_taxes` | Pending final field map and reconciliation |
| 108 | `product_translations` | 8 | 26 | `legacy.product_translations` | Pending final field map and reconciliation |
| 109 | `products` | 87 | 24 | `legacy.products` | Pending final field map and reconciliation |
| 110 | `proxypay_payments` | 9 | 0 | `legacy.proxypay_payments` | Pending final field map and reconciliation |
| 111 | `refund_reason_translations` | 6 | 0 | `legacy.refund_reason_translations` | Pending final field map and reconciliation |
| 112 | `refund_reasons` | 6 | 0 | `legacy.refund_reasons` | Pending final field map and reconciliation |
| 113 | `refund_requests` | 31 | 0 | `legacy.refund_requests` | Pending final field map and reconciliation |
| 114 | `registration_verification_codes` | 7 | 0 | `legacy.registration_verification_codes` | Pending final field map and reconciliation |
| 115 | `reviews` | 14 | 0 | `legacy.reviews` | Pending final field map and reconciliation |
| 116 | `role_has_permissions` | 2 | 349 | `legacy.role_has_permissions` | Pending final field map and reconciliation |
| 117 | `role_translations` | 6 | 1 | `legacy.role_translations` | Pending final field map and reconciliation |
| 118 | `roles` | 5 | 2 | `legacy.roles` | Pending final field map and reconciliation |
| 119 | `searches` | 5 | 6 | `legacy.searches` | Pending final field map and reconciliation |
| 120 | `seller_admin_conversations` | 5 | 0 | `legacy.seller_admin_conversations` | Pending final field map and reconciliation |
| 121 | `seller_admin_messages` | 7 | 0 | `legacy.seller_admin_messages` | Pending final field map and reconciliation |
| 122 | `seller_admin_notice_sellers` | 6 | 0 | `legacy.seller_admin_notice_sellers` | Pending final field map and reconciliation |
| 123 | `seller_admin_notices` | 9 | 4 | `legacy.seller_admin_notices` | Pending final field map and reconciliation |
| 124 | `seller_admin_promotion_participate_products` | 10 | 0 | `legacy.seller_admin_promotion_participate_products` | Pending final field map and reconciliation |
| 125 | `seller_admin_promotion_participates` | 6 | 0 | `legacy.seller_admin_promotion_participates` | Pending final field map and reconciliation |
| 126 | `seller_admin_promotion_sellers` | 7 | 0 | `legacy.seller_admin_promotion_sellers` | Pending final field map and reconciliation |
| 127 | `seller_admin_promotions` | 7 | 0 | `legacy.seller_admin_promotions` | Pending final field map and reconciliation |
| 128 | `seller_admin_requests` | 14 | 0 | `legacy.seller_admin_requests` | Pending final field map and reconciliation |
| 129 | `seller_categories` | 8 | 0 | `legacy.seller_categories` | Pending final field map and reconciliation |
| 130 | `seller_package_payments` | 11 | 1 | `legacy.seller_package_payments` | Pending final field map and reconciliation |
| 131 | `seller_package_translations` | 6 | 1 | `legacy.seller_package_translations` | Pending final field map and reconciliation |
| 132 | `seller_packages` | 9 | 1 | `legacy.seller_packages` | Pending final field map and reconciliation |
| 133 | `seller_withdraw_requests` | 8 | 0 | `legacy.seller_withdraw_requests` | Pending final field map and reconciliation |
| 134 | `sellers` | 16 | 1 | `legacy.sellers` | Pending final field map and reconciliation |
| 135 | `shipping_box_sizes` | 8 | 0 | `legacy.shipping_box_sizes` | Pending final field map and reconciliation |
| 136 | `shipping_systems` | 6 | 0 | `legacy.shipping_systems` | Pending final field map and reconciliation |
| 137 | `shops` | 58 | 6 | `legacy.shops` | Pending final field map and reconciliation |
| 138 | `size_chart_details` | 8 | 38 | `legacy.size_chart_details` | Pending final field map and reconciliation |
| 139 | `size_charts` | 15 | 3 | `legacy.size_charts` | Pending final field map and reconciliation |
| 140 | `sms_templates` | 7 | 10 | `legacy.sms_templates` | Pending final field map and reconciliation |
| 141 | `staff` | 5 | 1 | `legacy.staff` | Pending final field map and reconciliation |
| 142 | `states` | 7 | 4091 | `legacy.states` | Pending final field map and reconciliation |
| 143 | `subscribers` | 4 | 0 | `legacy.subscribers` | Pending final field map and reconciliation |
| 144 | `taxes` | 5 | 1 | `legacy.taxes` | Pending final field map and reconciliation |
| 145 | `ticket_replies` | 7 | 0 | `legacy.ticket_replies` | Pending final field map and reconciliation |
| 146 | `tickets` | 11 | 0 | `legacy.tickets` | Pending final field map and reconciliation |
| 147 | `top_banner_translations` | 6 | 4 | `legacy.top_banner_translations` | Pending final field map and reconciliation |
| 148 | `top_banners` | 6 | 4 | `legacy.top_banners` | Pending final field map and reconciliation |
| 149 | `transactions` | 10 | 0 | `legacy.transactions` | Pending final field map and reconciliation |
| 150 | `translations` | 6 | 28634 | `legacy.translations` | Pending final field map and reconciliation |
| 151 | `units` | 4 | 6 | `legacy.units` | Pending final field map and reconciliation |
| 152 | `uploads` | 11 | 226 | `legacy.uploads` | Pending final field map and reconciliation |
| 153 | `user_coupons` | 8 | 0 | `legacy.user_coupons` | Pending final field map and reconciliation |
| 154 | `users` | 39 | 11 | `legacy.users` | Pending final field map and reconciliation |
| 155 | `wallets` | 11 | 0 | `legacy.wallets` | Pending final field map and reconciliation |
| 156 | `warranties` | 5 | 4 | `legacy.warranties` | Pending final field map and reconciliation |
| 157 | `warranty_translations` | 6 | 4 | `legacy.warranty_translations` | Pending final field map and reconciliation |
| 158 | `wholesale_prices` | 7 | 0 | `legacy.wholesale_prices` | Pending final field map and reconciliation |
| 159 | `wishlists` | 5 | 0 | `legacy.wishlists` | Pending final field map and reconciliation |
| 160 | `zones` | 5 | 0 | `legacy.zones` | Pending final field map and reconciliation |

## Mandatory group sign-off

- Identity/permissions and every translation table: preserve role relationships, language fallback and source IDs.
- Orders/payments/wallet/commission/payout/refund: exact counts and currency totals, no unaccounted duplicate or missing transaction.
- Catalog/media/CMS: stock, media checksum, published URLs and redirect inventory.
- Courier/sourcing: distinguish empty live tables from source-only migrations and provider placeholders.
- Notifications/search/analytics: document retention and privacy decisions even when data is derived.

For import order, transforms and cutover checks see [12_DATA_MIGRATION_PLAN.md](./12_DATA_MIGRATION_PLAN.md) and [14_VERIFICATION_AND_ROLLOUT.md](./14_VERIFICATION_AND_ROLLOUT.md).

