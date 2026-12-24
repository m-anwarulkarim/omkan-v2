# Live Hostinger configuration and data counts

Checked: 2026-12-24 (Asia/Dhaka) with read-only queries against the production `omkan.shop` database. These are **live snapshot facts**, not a feature-completion certificate. No user records, provider credentials, payment details or setting values outside the explicit nonsecret allowlist are included.

Database: **160 tables**, of which **80 contain rows** and **80 are empty**. There are **21 selected safe setting values** below and **312 distinct setting keys** in 319 setting rows.

## Activated addon records

The `activated` column is a database switch. It does not prove the addon is installed in `addons/`, that all screens work, or that a transaction completed.

| Identifier | Activated |
| --- | ---: |
| `affiliate_system` | 1 |
| `auction` | 1 |
| `club_point` | 1 |
| `customer_app` | 1 |
| `delivery_boy` | 1 |
| `offline_payment` | 1 |
| `otp_system` | 1 |
| `paytm` | 1 |
| `pos_system` | 1 |
| `refund_request` | 1 |
| `seller_subscription` | 1 |
| `wholesale` | 1 |

## Selected nonsecret settings

| Key | Live value | Interpretation |
| --- | --- | --- |
| `ai_activation` | `0` | Configuration flag only; not a transaction test |
| `authentication_layout_select` | `boxed` | Current layout or mode |
| `cash_payment` | `1` | Configuration flag only; not a transaction test |
| `enable_auction_products` | `1` | Configuration flag only; not a transaction test |
| `guest_checkout_activation` | `1` | Configuration flag only; not a transaction test |
| `header_element` | `10` | Current layout or mode |
| `home_default_currency` | `1` | Configuration flag only; not a transaction test |
| `homepage_select` | `nexa` | Current layout or mode |
| `kazi_api_enabled` | `1` | Configuration flag only; not a transaction test |
| `kazi_api_global_fallback` | `1` | Configuration flag only; not a transaction test |
| `kazi_image_search_enabled` | `1` | Configuration flag only; not a transaction test |
| `kazi_voice_search_enabled` | `1` | Configuration flag only; not a transaction test |
| `maintenance_mode` | `0` | Configuration flag only |
| `newsletter_activation` | `1` | Configuration flag only; not a transaction test |
| `paytm_payment` | `1` | Configuration flag only; not a transaction test |
| `pos_activation_for_seller` | `1` | Configuration flag only; not a transaction test |
| `product_query_activation` | `1` | Configuration flag only; not a transaction test |
| `shipping_type` | `product_wise_shipping` | Current layout or mode |
| `system_default_currency` | `1` | Configuration flag only; not a transaction test |
| `vendor_system_activation` | `1` | Configuration flag only; not a transaction test |
| `wallet_system` | `1` | Configuration flag only; not a transaction test |

## Payment method flags

The live `payment_methods` table contains **25 rows and 0 active rows**. Meanwhile `paytm_payment=1`, `cash_payment=1`, and the `paytm` addon record is activated. These flags come from different mechanisms; do not treat them as proof that Paytm or any online gateway can currently process a payment. The actual checkout method list and callbacks need an authenticated transaction check.

| Method | `active` | Addon identifier |
| --- | ---: | --- |
| `aamarpay` | 0 | — |
| `authorizenet` | 0 | — |
| `bkash` | 0 | — |
| `flutterwave` | 0 | `african_pg` |
| `instamojo` | 0 | — |
| `iyzico` | 0 | — |
| `khalti` | 0 | `paytm` |
| `mercadopago` | 0 | — |
| `myfatoorah` | 0 | `paytm` |
| `nagad` | 0 | — |
| `ngenius` | 0 | — |
| `payfast` | 0 | `african_pg` |
| `payhere` | 0 | — |
| `payku` | 0 | — |
| `paymob` | 0 | — |
| `paypal` | 0 | — |
| `paystack` | 0 | — |
| `paytm` | 0 | `paytm` |
| `phonepe` | 0 | `paytm` |
| `razorpay` | 0 | — |
| `sslcommerz` | 0 | — |
| `stripe` | 0 | — |
| `tap` | 0 | — |
| `toyyibpay` | 0 | `paytm` |
| `voguepay` | 0 | — |

## Recorded migrations

- `2014_10_12_000000_create_users_table`
- `2014_10_12_100000_create_password_resets_table`
- `2026_12_21_000001_create_external_sourcing_orders_table`
- `2026_12_23_000001_create_courier_management_tables`

The source has `2026_12_23_000002_create_courier_operations_table.php`, but it is not in the live `migrations` table and `courier_operations` is absent. Do not run it as part of this documentation work.

## Aggregate data states

| Source grouping | Value | Count |
| --- | --- | ---: |
| `users` | `admin` | 1 |
| `users` | `customer` | 3 |
| `users` | `seller` | 6 |
| `users` | `staff` | 1 |
| `products` | `admin` | 15 |
| `products` | `seller` | 9 |
| `orders` | `unpaid` | 1 |
| `orders_delivery` | `confirmed` | 1 |
| `refund_requests` | no rows | 0 |
| `external_sourcing_orders` | no rows | 0 |

## Row count for every live table

Counts can change after this snapshot. Take a fresh consistent snapshot before migration or reconciliation.

| Table | Rows | Table | Rows |
| --- | ---: | --- | ---: |
| `addons` | 12 | `model_has_roles` | 2 |
| `addresses` | 2 | `note_translations` | 4 |
| `affiliate_configs` | 2 | `notes` | 4 |
| `affiliate_logs` | 0 | `notification_type_translations` | 0 |
| `affiliate_options` | 3 | `notification_types` | 30 |
| `affiliate_payments` | 1 | `notifications` | 9 |
| `affiliate_stats` | 0 | `offline_payout_methods` | 0 |
| `affiliate_users` | 1 | `order_details` | 1 |
| `affiliate_withdraw_requests` | 0 | `orders` | 1 |
| `ai_prompts` | 1 | `otp_configurations` | 9 |
| `ai_usage_logs` | 0 | `page_translations` | 0 |
| `app_translations` | 3620 | `pages` | 10 |
| `area_translations` | 0 | `password_resets` | 0 |
| `areas` | 0 | `payku_payments` | 0 |
| `attribute_category` | 0 | `payku_transactions` | 0 |
| `attribute_translations` | 12 | `payment_informations` | 0 |
| `attribute_values` | 91 | `payment_methods` | 25 |
| `attributes` | 12 | `payments` | 0 |
| `auction_product_bids` | 0 | `permissions` | 360 |
| `blog_categories` | 1 | `personal_access_tokens` | 5 |
| `blogs` | 1 | `pickup_addresses` | 0 |
| `brand_translations` | 21 | `pickup_point_translations` | 0 |
| `brands` | 23 | `pickup_points` | 0 |
| `business_settings` | 319 | `product_categories` | 106 |
| `carrier_range_prices` | 0 | `product_queries` | 0 |
| `carrier_ranges` | 0 | `product_stocks` | 24 |
| `carriers` | 0 | `product_taxes` | 24 |
| `carts` | 0 | `product_translations` | 26 |
| `categories` | 141 | `products` | 24 |
| `category_translations` | 112 | `proxypay_payments` | 0 |
| `cities` | 47940 | `refund_reason_translations` | 0 |
| `city_translations` | 0 | `refund_reasons` | 0 |
| `club_point_details` | 0 | `refund_requests` | 0 |
| `club_points` | 0 | `registration_verification_codes` | 0 |
| `colors` | 143 | `reviews` | 0 |
| `combined_orders` | 1 | `role_has_permissions` | 349 |
| `commission_histories` | 0 | `role_translations` | 1 |
| `contacts` | 0 | `roles` | 2 |
| `conversations` | 0 | `searches` | 6 |
| `countries` | 246 | `seller_admin_conversations` | 0 |
| `coupon_usages` | 0 | `seller_admin_messages` | 0 |
| `coupons` | 0 | `seller_admin_notice_sellers` | 0 |
| `courier_integrations` | 0 | `seller_admin_notices` | 4 |
| `courier_shipments` | 0 | `seller_admin_promotion_participate_products` | 0 |
| `currencies` | 26 | `seller_admin_promotion_participates` | 0 |
| `custom_alerts` | 3 | `seller_admin_promotion_sellers` | 0 |
| `custom_label_translations` | 4 | `seller_admin_promotions` | 0 |
| `custom_labels` | 4 | `seller_admin_requests` | 0 |
| `custom_sale_alerts` | 0 | `seller_categories` | 0 |
| `customer_package_payments` | 0 | `seller_package_payments` | 1 |
| `customer_package_translations` | 0 | `seller_package_translations` | 1 |
| `customer_packages` | 0 | `seller_packages` | 1 |
| `customer_product_translations` | 0 | `seller_withdraw_requests` | 0 |
| `customer_products` | 0 | `sellers` | 1 |
| `delivery_boy_collections` | 0 | `shipping_box_sizes` | 0 |
| `delivery_boy_payments` | 0 | `shipping_systems` | 0 |
| `delivery_boys` | 0 | `shops` | 6 |
| `delivery_histories` | 0 | `size_chart_details` | 38 |
| `dynamic_popups` | 2 | `size_charts` | 3 |
| `element_styles` | 42 | `sms_templates` | 10 |
| `element_translations` | 0 | `staff` | 1 |
| `element_types` | 16 | `states` | 4091 |
| `elements` | 4 | `subscribers` | 0 |
| `email_templates` | 68 | `taxes` | 1 |
| `external_sourcing_orders` | 0 | `ticket_replies` | 0 |
| `firebase_notifications` | 0 | `tickets` | 0 |
| `flash_deal_products` | 19 | `top_banner_translations` | 4 |
| `flash_deal_translations` | 4 | `top_banners` | 4 |
| `flash_deals` | 4 | `transactions` | 0 |
| `follow_sellers` | 0 | `translations` | 28634 |
| `frequently_bought_products` | 0 | `units` | 6 |
| `guest_otp_verifications` | 0 | `uploads` | 226 |
| `home_categories` | 2 | `user_coupons` | 0 |
| `languages` | 3 | `users` | 11 |
| `last_viewed_products` | 5 | `wallets` | 0 |
| `manual_payment_methods` | 0 | `warranties` | 4 |
| `measurement_points` | 13 | `warranty_translations` | 4 |
| `messages` | 0 | `wholesale_prices` | 0 |
| `migrations` | 4 | `wishlists` | 0 |
| `model_has_permissions` | 0 | `zones` | 0 |

## All distinct setting keys (names only)

These names show configuration surface area. No credential or personal value is reproduced. The existence of a key does not establish that the feature is enabled.

| Key | Key | Key | Key |
| --- | --- | --- | --- |
| `aamarpay_sandbox` | `about_us_description` | `admin_login_background` | `admin_login_page_image` |
| `ai_activation` | `all_category_element` | `app_store_link` | `auction_banner_image` |
| `auction_banner_image_small` | `auction_content_bg_color` | `auction_product_bg_color` | `auction_product_btn_color` |
| `auction_section_bg_color` | `auction_section_outline` | `auction_section_outline_color` | `auction_title_sub_text` |
| `authentication_layout_select` | `authorizenet_sandbox` | `base_color` | `base_hov_color` |
| `best_selling` | `best_selling_products_title_sub_text` | `best_selling_section_bg_color` | `best_selling_section_outline` |
| `best_selling_section_outline_color` | `bkash_sandbox` | `bottom_header_bg_color` | `bottom_header_text_color` |
| `brands_section_bg_color` | `brands_section_outline` | `brands_section_outline_color` | `cash_payment` |
| `category_wise_commission` | `child_categories` | `classified_banner_image` | `classified_banner_image_small` |
| `classified_bg_color` | `classified_product` | `classified_section_bg_color` | `classified_section_outline` |
| `classified_section_outline_color` | `classified_title_sub_text` | `club_point_convert_rate` | `contact_address` |
| `contact_email` | `contact_phone` | `conversation_system` | `coupon_background_image` |
| `coupon_system` | `cupon_text_color` | `currency_format` | `current_version` |
| `custom_alert_location` | `customer_login_page_image` | `customer_register_page_image` | `decimal_separator` |
| `delivery_boy_app_link` | `delivery_boy_login_page_image` | `digital_product_manage_by_seller` | `email_verification` |
| `enable_app_store_link` | `enable_auction_products` | `enable_banner_1` | `enable_banner_2` |
| `enable_banner_3` | `enable_best_selling_products` | `enable_categories` | `enable_classified_products` |
| `enable_delivery_app_link` | `enable_featured_categories` | `enable_featured_products` | `enable_flash_deal` |
| `enable_footer_policy_section` | `enable_frequently_bought_section` | `enable_more_from_this_seller_section` | `enable_play_store_link` |
| `enable_policy_section` | `enable_product_description_section` | `enable_product_queries_section` | `enable_product_related_section` |
| `enable_ratings_and_review_section` | `enable_seller_app_link` | `enable_shop_by_brand` | `enable_shop_by_seller` |
| `enable_sub_footer` | `enable_sub_footer_section` | `enable_todays_deal` | `facebook_chat` |
| `facebook_link` | `facebook_login` | `facebook_pixel` | `facebook_pixel_capi` |
| `featured_categories_text` | `featured_categories_title_sub_text` | `featured_category_btn_color` | `featured_category_section_bg_color` |
| `featured_category_section_btn_text_color` | `featured_category_section_outline` | `featured_category_section_outline_color` | `featured_category_texts` |
| `featured_products_title_sub_text` | `featured_section_bg_color` | `featured_section_outline` | `featured_section_outline_color` |
| `flash_deal_banner` | `flash_deal_banner_menu_text` | `flash_deal_banner_small` | `flash_deal_bg_color` |
| `flash_deal_bg_full_width` | `flash_deal_card_bg_image` | `flash_deal_card_bg_subtitle` | `flash_deal_card_bg_title` |
| `flash_deal_card_text` | `flash_deal_section_outline` | `flash_deal_section_outline_color` | `flat_rate_shipping_cost` |
| `footer_bg_color` | `footer_description` | `footer_element` | `footer_logo` |
| `footer_text_color` | `footer_title` | `forgot_password_page_image` | `frontend_copyright_text` |
| `gemini_model` | `google_analytics` | `google_firebase` | `google_login` |
| `google_map` | `google_recaptcha` | `guest_checkout_activation` | `guest_checkout_active` |
| `has_state` | `header_element` | `header_logo` | `header_menu_labels` |
| `header_menu_links` | `header_nav_menu_text` | `header_stikcy` | `helpline_number` |
| `hero_bg_color` | `home_banner1_images` | `home_banner1_links` | `home_banner2_images` |
| `home_banner2_links` | `home_banner3_images` | `home_banner3_links` | `home_banner4_images` |
| `home_banner4_links` | `home_banner5_images` | `home_banner5_links` | `home_banner6_images` |
| `home_banner6_links` | `home_categories` | `home_categories_content_bg_color` | `home_categories_content_outline` |
| `home_categories_content_outline_color` | `home_categories_section_bg_color` | `home_default_currency` | `home_slider_images` |
| `home_slider_links` | `homepage_select` | `instagram_link` | `instamojo_sandbox` |
| `invoice_config` | `item_name` | `iyzico_sandbox` | `kazi_api_base_url` |
| `kazi_api_country_code` | `kazi_api_default_eta` | `kazi_api_enabled` | `kazi_api_global_fallback` |
| `kazi_api_key` | `kazi_api_markup_pct` | `kazi_image_search_enabled` | `kazi_voice_search_enabled` |
| `kazi_voice_search_lang` | `khalti_sandbox` | `last_viewed_product_activation` | `linkedin_link` |
| `main_categories` | `maintenance_mode` | `megamenu_element` | `meta_description` |
| `meta_image` | `meta_keywords` | `meta_title` | `middle_header_bg_color` |
| `middle_header_text_color` | `min_order_amount_check_activat` | `minimum_order_amount` | `myfatoorah` |
| `myfatoorah_sandbox` | `navbar_bg_color` | `navbar_text_color` | `new_product_card_bg_image` |
| `new_product_card_bg_subtitle` | `new_product_card_bg_title` | `new_product_card_text` | `new_products_section_bg_color` |
| `new_products_section_outline` | `new_products_section_outline_color` | `newsletter_activation` | `no_of_decimals` |
| `notification_show_type` | `order_messege_template` | `order_tracking` | `password_reset_page_image` |
| `payhere_sandbox` | `payment_method_images` | `paypal_sandbox` | `paytm_payment` |
| `payumoney_payment` | `payumoney_sandbox` | `phone_number_verify_page_image` | `phonepe_payment` |
| `phonepe_sandbox` | `pickup_point` | `play_store_link` | `policy_section_bg_color` |
| `policy_section_text_color` | `pos_activation_for_seller` | `product_activation` | `product_external_link_for_seller` |
| `product_query_activation` | `proxypay` | `proxypay_sandbox` | `purchase_code` |
| `refund_request_time` | `search_bg_color` | `search_text_color` | `secondary_base_color` |
| `secondary_base_hov_color` | `seller_app_link` | `seller_auction_product` | `seller_can_add_note` |
| `seller_commission_type` | `seller_login_page_image` | `seller_monthly_token_limit` | `seller_product_refund_approval` |
| `seller_register_page_image` | `seller_wholesale_product` | `sellers_section_bg_color` | `sellers_section_outline` |
| `sellers_section_outline_color` | `shipping_cost_admin` | `shipping_label` | `shipping_type` |
| `shop_by_brand_title_sub_text` | `shop_by_seller_title_sub_text` | `show_currency_switcher` | `show_full_width_footer` |
| `show_full_width_header` | `show_full_width_policy_section` | `show_full_width_sub_footer` | `show_full_width_top_bar` |
| `show_language_switcher` | `show_social_links` | `show_vendors` | `site_icon` |
| `site_motto` | `site_name` | `slider_section_bg_color` | `slider_section_full_width` |
| `small_home_banner3_images` | `small_home_slider_images` | `sslcommerz_sandbox` | `sub_footer_bg_color` |
| `sub_footer_text_color` | `symbol_format` | `system_default_currency` | `system_font_family` |
| `system_logo_black` | `system_logo_white` | `thermal_printer` | `timezone` |
| `todays_deal_banner_text_color` | `todays_deal_card_bg_image` | `todays_deal_card_bg_subtitle` | `todays_deal_card_bg_title` |
| `todays_deal_card_text` | `todays_deal_section_bg` | `todays_deal_section_bg_color` | `todays_deal_title_sub_text` |
| `top_banner_background_color` | `top_banner_image` | `top_banner_image_for_mobile` | `top_banner_image_for_tabs` |
| `top_banner_text_color` | `top_header_bg_color` | `top_header_text_color` | `top10_brands` |
| `top10_categories` | `toyyibpay_payment` | `toyyibpay_sandbox` | `twitter_link` |
| `twitter_login` | `uploaded_image_format` | `use_floating_buttons` | `vendor_commission` |
| `vendor_system_activation` | `verification_form` | `voguepay_sandbox` | `wallet_system` |
| `website_name` | `whatsapp_chat` | `whatsapp_order` | `whatsapp_order_seller_prods` |
| `widget_one` | `widget_one_labels` | `widget_one_links` | `youtube_link` |

The exact table/column schema is in [11_LIVE_DATABASE_SCHEMA.md](./11_LIVE_DATABASE_SCHEMA.md); the migration checklist is in [17_TABLE_MIGRATION_CHECKLIST.md](../../plans/17_TABLE_MIGRATION_CHECKLIST.md).

