# Live `install` source and database inventory

Checked: 2026-12-24 (Asia/Dhaka). This is a factual inventory, not a claim that every route or addon works. The exact deployed source commit was `67811474734cd8e30e8d12a72b84c0470b24f0a9`. Live/local source hashes matched for 1,879 files after normalizing Windows/Linux line endings; four live-only `.DS_Store` metadata files were excluded.

## How to read this inventory

- Database names came from a read-only `SHOW TABLES` query on the live `omkan.shop` database. No rows, credentials, or personal data are included.
- Route counts below exclude full-line comments and count direct `Route::get/post/put/patch/delete/any/match/resource/apiResource` declarations in the file. A resource can expand into several runtime routes; groups and conditional registration can change the effective route list.
- Blade counts cover files in the matching local `install` checkout. File presence proves implementation source exists, not that a module is enabled or a transaction succeeds.

## Route files (31)

| Source file | Direct declarations | Primary area |
| --- | ---: | --- |
| `routes/admin.php` | 642 | Admin and settings |
| `routes/affiliate.php` | 26 | Affiliate |
| `routes/african_pg.php` | 25 | Gateway, infrastructure or installation route file |
| `routes/api.php` | 272 | Customer/mobile API |
| `routes/api_seller.php` | 116 | Seller/mobile API |
| `routes/auction.php` | 26 | Auction |
| `routes/channels.php` | 0 | Gateway, infrastructure or installation route file |
| `routes/club_points.php` | 13 | Club points |
| `routes/console.php` | 0 | Gateway, infrastructure or installation route file |
| `routes/cybersource.php` | 1 | Gateway, infrastructure or installation route file |
| `routes/delivery_boy.php` | 22 | Rider and admin rider |
| `routes/gst.php` | 9 | GST |
| `routes/install.php` | 11 | Gateway, infrastructure or installation route file |
| `routes/knet.php` | 3 | Gateway, infrastructure or installation route file |
| `routes/offline_payment.php` | 30 | Offline payments |
| `routes/otp.php` | 21 | OTP |
| `routes/pathao.php` | 4 | Legacy Pathao addon routes |
| `routes/paytm.php` | 11 | Gateway, infrastructure or installation route file |
| `routes/pos.php` | 39 | POS |
| `routes/preorder.php` | 88 | Preorder |
| `routes/redx.php` | 9 | Legacy RedX addon routes |
| `routes/refund_request.php` | 47 | Refunds |
| `routes/seller.php` | 143 | Seller panel |
| `routes/seller_package.php` | 7 | Seller subscriptions |
| `routes/shiprocket.php` | 9 | Legacy Shiprocket addon routes |
| `routes/sourcing.php` | 4 | Custom Kazi sourcing (required from web.php) |
| `routes/steadfast.php` | 3 | Legacy Steadfast addon routes |
| `routes/uddoktapay.php` | 4 | Gateway, infrastructure or installation route file |
| `routes/update.php` | 1 | Gateway, infrastructure or installation route file |
| `routes/web.php` | 247 | Public web and customer |
| `routes/wholesale.php` | 14 | Wholesale |

## Blade view roots (all 28, 1,102 files)

| Source directory | Blade files |
| --- | ---: |
| `resources/views/affiliate` | 15 |
| `resources/views/all_category_layout` | 2 |
| `resources/views/auction` | 22 |
| `resources/views/auth` | 48 |
| `resources/views/backend` | 433 |
| `resources/views/categories` | 1 |
| `resources/views/club_points` | 6 |
| `resources/views/components` | 2 |
| `resources/views/delivery_boys` | 17 |
| `resources/views/emails` | 10 |
| `resources/views/errors` | 4 |
| `resources/views/footer` | 3 |
| `resources/views/frontend` | 247 |
| `resources/views/header` | 7 |
| `resources/views/installation` | 8 |
| `resources/views/manual_payment_methods` | 13 |
| `resources/views/modals` | 8 |
| `resources/views/offcanvas` | 2 |
| `resources/views/otp_systems` | 11 |
| `resources/views/partials` | 17 |
| `resources/views/paytm` | 6 |
| `resources/views/preorder` | 95 |
| `resources/views/refund_request` | 31 |
| `resources/views/seller` | 78 |
| `resources/views/seller_packages` | 5 |
| `resources/views/update` | 4 |
| `resources/views/uploader` | 1 |
| `resources/views/wholesale` | 6 |

Full paths for every Blade view are in [20_LIVE_VIEW_FILES.md](./20_LIVE_VIEW_FILES.md).

## All live database tables (160)

The following names are exhaustive for the checked database. `courier_operations` is **not** in this list; its migration exists in source but has not been applied on live.

| # | Table | # | Table | # | Table | # | Table |
| ---: | --- | ---: | --- | ---: | --- | ---: | --- |
| 1 | `addons` | 41 | `coupon_usages` | 81 | `model_has_roles` | 121 | `seller_admin_messages` |
| 2 | `addresses` | 42 | `coupons` | 82 | `note_translations` | 122 | `seller_admin_notice_sellers` |
| 3 | `affiliate_configs` | 43 | `courier_integrations` | 83 | `notes` | 123 | `seller_admin_notices` |
| 4 | `affiliate_logs` | 44 | `courier_shipments` | 84 | `notification_type_translations` | 124 | `seller_admin_promotion_participate_products` |
| 5 | `affiliate_options` | 45 | `currencies` | 85 | `notification_types` | 125 | `seller_admin_promotion_participates` |
| 6 | `affiliate_payments` | 46 | `custom_alerts` | 86 | `notifications` | 126 | `seller_admin_promotion_sellers` |
| 7 | `affiliate_stats` | 47 | `custom_label_translations` | 87 | `offline_payout_methods` | 127 | `seller_admin_promotions` |
| 8 | `affiliate_users` | 48 | `custom_labels` | 88 | `order_details` | 128 | `seller_admin_requests` |
| 9 | `affiliate_withdraw_requests` | 49 | `custom_sale_alerts` | 89 | `orders` | 129 | `seller_categories` |
| 10 | `ai_prompts` | 50 | `customer_package_payments` | 90 | `otp_configurations` | 130 | `seller_package_payments` |
| 11 | `ai_usage_logs` | 51 | `customer_package_translations` | 91 | `page_translations` | 131 | `seller_package_translations` |
| 12 | `app_translations` | 52 | `customer_packages` | 92 | `pages` | 132 | `seller_packages` |
| 13 | `area_translations` | 53 | `customer_product_translations` | 93 | `password_resets` | 133 | `seller_withdraw_requests` |
| 14 | `areas` | 54 | `customer_products` | 94 | `payku_payments` | 134 | `sellers` |
| 15 | `attribute_category` | 55 | `delivery_boy_collections` | 95 | `payku_transactions` | 135 | `shipping_box_sizes` |
| 16 | `attribute_translations` | 56 | `delivery_boy_payments` | 96 | `payment_informations` | 136 | `shipping_systems` |
| 17 | `attribute_values` | 57 | `delivery_boys` | 97 | `payment_methods` | 137 | `shops` |
| 18 | `attributes` | 58 | `delivery_histories` | 98 | `payments` | 138 | `size_chart_details` |
| 19 | `auction_product_bids` | 59 | `dynamic_popups` | 99 | `permissions` | 139 | `size_charts` |
| 20 | `blog_categories` | 60 | `element_styles` | 100 | `personal_access_tokens` | 140 | `sms_templates` |
| 21 | `blogs` | 61 | `element_translations` | 101 | `pickup_addresses` | 141 | `staff` |
| 22 | `brand_translations` | 62 | `element_types` | 102 | `pickup_point_translations` | 142 | `states` |
| 23 | `brands` | 63 | `elements` | 103 | `pickup_points` | 143 | `subscribers` |
| 24 | `business_settings` | 64 | `email_templates` | 104 | `product_categories` | 144 | `taxes` |
| 25 | `carrier_range_prices` | 65 | `external_sourcing_orders` | 105 | `product_queries` | 145 | `ticket_replies` |
| 26 | `carrier_ranges` | 66 | `firebase_notifications` | 106 | `product_stocks` | 146 | `tickets` |
| 27 | `carriers` | 67 | `flash_deal_products` | 107 | `product_taxes` | 147 | `top_banner_translations` |
| 28 | `carts` | 68 | `flash_deal_translations` | 108 | `product_translations` | 148 | `top_banners` |
| 29 | `categories` | 69 | `flash_deals` | 109 | `products` | 149 | `transactions` |
| 30 | `category_translations` | 70 | `follow_sellers` | 110 | `proxypay_payments` | 150 | `translations` |
| 31 | `cities` | 71 | `frequently_bought_products` | 111 | `refund_reason_translations` | 151 | `units` |
| 32 | `city_translations` | 72 | `guest_otp_verifications` | 112 | `refund_reasons` | 152 | `uploads` |
| 33 | `club_point_details` | 73 | `home_categories` | 113 | `refund_requests` | 153 | `user_coupons` |
| 34 | `club_points` | 74 | `languages` | 114 | `registration_verification_codes` | 154 | `users` |
| 35 | `colors` | 75 | `last_viewed_products` | 115 | `reviews` | 155 | `wallets` |
| 36 | `combined_orders` | 76 | `manual_payment_methods` | 116 | `role_has_permissions` | 156 | `warranties` |
| 37 | `commission_histories` | 77 | `measurement_points` | 117 | `role_translations` | 157 | `warranty_translations` |
| 38 | `contacts` | 78 | `messages` | 118 | `roles` | 158 | `wholesale_prices` |
| 39 | `conversations` | 79 | `migrations` | 119 | `searches` | 159 | `wishlists` |
| 40 | `countries` | 80 | `model_has_permissions` | 120 | `seller_admin_conversations` | 160 | `zones` |

## Other source boundaries

- `app/Providers/RouteServiceProvider.php` loads most route files. `routes/web.php` also requires `routes/sourcing.php`. `routes/console.php` defines the sample `inspire` command.
- `app/Console/Kernel.php` currently has no active scheduled command. Future v2 worker jobs in `02_BACKEND_API.md` are proposed behavior, not a port of a current Laravel schedule.
- The source contains 273 PHP controller files under `app/Http/Controllers`, 197 model files under `app/Models`, 7 migration files under `database/migrations`, and 25 middleware files under `app/Http/Middleware`.
- `config/couriers.php` defines 33 custom-manager cards: 1 API adapter (`steadfast`) and 32 `coming_soon` entries. Separate legacy addon routes for Pathao, RedX, Shiprocket and Steadfast require their own activation and transaction checks.

## Next mapping level

Use [03_DATABASE_SCHEMA.md](../../plans/03_DATABASE_SCHEMA.md) for target entity design and [10_DOMAIN_WORKFLOWS.md](../../plans/10_DOMAIN_WORKFLOWS.md) for state transitions. Every live table above needs an explicit migrate/transform/archive decision and row-count reconciliation before cutover.

