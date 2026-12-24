# Live Laravel Blade view inventory

Checked: 2026-12-24 against the matching deployed `install` source. **All 1,102 Blade files** under `resources/views` are listed. Presence of a file does not prove its route is registered, its addon is active, or its UI is visible. Confirm runtime behavior separately.

## Top-level directories

| Directory | Blade files |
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

## File paths by directory

### `affiliate` (15)

- `resources/views/affiliate/affiliate_logs.blade.php`
- `resources/views/affiliate/affiliate_withdraw_modal.blade.php`
- `resources/views/affiliate/affiliate_withdraw_requests.blade.php`
- `resources/views/affiliate/configs.blade.php`
- `resources/views/affiliate/frontend/apply_for_affiliate.blade.php`
- `resources/views/affiliate/frontend/index.blade.php`
- `resources/views/affiliate/frontend/payment_history.blade.php`
- `resources/views/affiliate/frontend/payment_settings.blade.php`
- `resources/views/affiliate/frontend/withdraw_request_history.blade.php`
- `resources/views/affiliate/index.blade.php`
- `resources/views/affiliate/payment_history.blade.php`
- `resources/views/affiliate/payment_modal.blade.php`
- `resources/views/affiliate/refferal_users.blade.php`
- `resources/views/affiliate/show_verification_request.blade.php`
- `resources/views/affiliate/users.blade.php`

### `all_category_layout` (2)

- `resources/views/all_category_layout/allcategorylayout1.blade.php`
- `resources/views/all_category_layout/allcategorylayout2.blade.php`

### `auction` (22)

- `resources/views/auction/auction_product_orders.blade.php`
- `resources/views/auction/auction_products/bids.blade.php`
- `resources/views/auction/auction_products/create.blade.php`
- `resources/views/auction/auction_products/edit.blade.php`
- `resources/views/auction/auction_products/index.blade.php`
- `resources/views/auction/frontend/addToCartAuction.blade.php`
- `resources/views/auction/frontend/all_auction_products.blade.php`
- `resources/views/auction/frontend/auction_product_details.blade.php`
- `resources/views/auction/frontend/classic/auction_products_section.blade.php`
- `resources/views/auction/frontend/megamart/auction_products_section.blade.php`
- `resources/views/auction/frontend/metro/auction_products_section.blade.php`
- `resources/views/auction/frontend/minima/auction_products_section.blade.php`
- `resources/views/auction/frontend/my_bidded_products.blade.php`
- `resources/views/auction/frontend/nexa/auction_products_section.blade.php`
- `resources/views/auction/frontend/purchase_history.blade.php`
- `resources/views/auction/frontend/reclassic/auction_products_section.blade.php`
- `resources/views/auction/frontend/seller/auction_product_edit.blade.php`
- `resources/views/auction/frontend/seller/auction_product_list.blade.php`
- `resources/views/auction/frontend/seller/auction_product_orders.blade.php`
- `resources/views/auction/frontend/seller/auction_product_upload.blade.php`
- `resources/views/auction/frontend/seller/auction_products_bids.blade.php`
- `resources/views/auction/frontend/thecore/auction_products_section.blade.php`

### `auth` (48)

- `resources/views/auth/boxed/admin_login.blade.php`
- `resources/views/auth/boxed/customer_reg_verification.blade.php`
- `resources/views/auth/boxed/customer_verify_confirmation.blade.php`
- `resources/views/auth/boxed/deliveryboy_login.blade.php`
- `resources/views/auth/boxed/forgot_password.blade.php`
- `resources/views/auth/boxed/reg_verification.blade.php`
- `resources/views/auth/boxed/reset_password.blade.php`
- `resources/views/auth/boxed/seller_login.blade.php`
- `resources/views/auth/boxed/seller_reg_verification.blade.php`
- `resources/views/auth/boxed/seller_registration.blade.php`
- `resources/views/auth/boxed/seller_verify_confirmation.blade.php`
- `resources/views/auth/boxed/user_login.blade.php`
- `resources/views/auth/boxed/user_registration.blade.php`
- `resources/views/auth/boxed/verify_email.blade.php`
- `resources/views/auth/focused/admin_login.blade.php`
- `resources/views/auth/focused/customer_reg_verification.blade.php`
- `resources/views/auth/focused/customer_verify_confirmation.blade.php`
- `resources/views/auth/focused/deliveryboy_login.blade.php`
- `resources/views/auth/focused/forgot_password.blade.php`
- `resources/views/auth/focused/reg_verification.blade.php`
- `resources/views/auth/focused/reset_password.blade.php`
- `resources/views/auth/focused/seller_login.blade.php`
- `resources/views/auth/focused/seller_reg_verification.blade.php`
- `resources/views/auth/focused/seller_registration.blade.php`
- `resources/views/auth/focused/seller_verify_confirmation.blade.php`
- `resources/views/auth/focused/user_login.blade.php`
- `resources/views/auth/focused/user_registration.blade.php`
- `resources/views/auth/focused/verify_email.blade.php`
- `resources/views/auth/free/admin_login.blade.php`
- `resources/views/auth/free/customer_reg_verification.blade.php`
- `resources/views/auth/free/customer_verify_confirmation.blade.php`
- `resources/views/auth/free/deliveryboy_login.blade.php`
- `resources/views/auth/free/forgot_password.blade.php`
- `resources/views/auth/free/reg_verification.blade.php`
- `resources/views/auth/free/reset_password.blade.php`
- `resources/views/auth/free/seller_login.blade.php`
- `resources/views/auth/free/seller_reg_verification.blade.php`
- `resources/views/auth/free/seller_registration.blade.php`
- `resources/views/auth/free/seller_verify_confirmation.blade.php`
- `resources/views/auth/free/user_login.blade.php`
- `resources/views/auth/free/user_registration.blade.php`
- `resources/views/auth/free/verify_email.blade.php`
- `resources/views/auth/layouts/authentication.blade.php`
- `resources/views/auth/login_register_js.blade.php`
- `resources/views/auth/login.blade.php`
- `resources/views/auth/passwords/email.blade.php`
- `resources/views/auth/register.blade.php`
- `resources/views/auth/verifyEmailOrPhone.blade.php`

### `backend` (433)

- `resources/views/backend/addons/create.blade.php`
- `resources/views/backend/addons/index.blade.php`
- `resources/views/backend/admin_profile/index.blade.php`
- `resources/views/backend/blog_system/blog/create.blade.php`
- `resources/views/backend/blog_system/blog/edit.blade.php`
- `resources/views/backend/blog_system/blog/index.blade.php`
- `resources/views/backend/blog_system/category/create.blade.php`
- `resources/views/backend/blog_system/category/edit.blade.php`
- `resources/views/backend/blog_system/category/index.blade.php`
- `resources/views/backend/catalogue/index.blade.php`
- `resources/views/backend/catalogue/products_table.blade.php`
- `resources/views/backend/chats/all_chat_modal.blade.php`
- `resources/views/backend/chats/chat_list.blade.php`
- `resources/views/backend/chats/notices.blade.php`
- `resources/views/backend/chats/plus_message.blade.php`
- `resources/views/backend/chats/plus_notice.blade.php`
- `resources/views/backend/chats/plus_promotion.blade.php`
- `resources/views/backend/chats/plus.blade.php`
- `resources/views/backend/chats/preset_notice.blade.php`
- `resources/views/backend/chats/promotions.blade.php`
- `resources/views/backend/chats/requests.blade.php`
- `resources/views/backend/chats/single_chat.blade.php`
- `resources/views/backend/customer/classified_products/index.blade.php`
- `resources/views/backend/customer/classified_products/table.blade.php`
- `resources/views/backend/customer/customer_packages/create.blade.php`
- `resources/views/backend/customer/customer_packages/edit.blade.php`
- `resources/views/backend/customer/customer_packages/index.blade.php`
- `resources/views/backend/customer/customers/create.blade.php`
- `resources/views/backend/customer/customers/index.blade.php`
- `resources/views/backend/customer/customers/table.blade.php`
- `resources/views/backend/customization/couriers/index.blade.php`
- `resources/views/backend/customization/couriers/order_panel.blade.php`
- `resources/views/backend/customization/couriers/show.blade.php`
- `resources/views/backend/customization/couriers/steadfast_data.blade.php`
- `resources/views/backend/customization/couriers/steadfast_finance.blade.php`
- `resources/views/backend/customization/couriers/steadfast_lookup.blade.php`
- `resources/views/backend/customization/couriers/steadfast_nav.blade.php`
- `resources/views/backend/customization/couriers/steadfast_operations.blade.php`
- `resources/views/backend/customization/couriers/steadfast_overview.blade.php`
- `resources/views/backend/customization/couriers/steadfast_payment.blade.php`
- `resources/views/backend/customization/couriers/steadfast_shipments.blade.php`
- `resources/views/backend/customization/kazi_api.blade.php`
- `resources/views/backend/customization/media_search.blade.php`
- `resources/views/backend/customization/settings.blade.php`
- `resources/views/backend/customization/smart_search.blade.php`
- `resources/views/backend/customization/sourcing_orders/index.blade.php`
- `resources/views/backend/customization/sourcing_orders/show.blade.php`
- `resources/views/backend/dashboard.blade.php`
- `resources/views/backend/dashboard/dashboard_js.blade.php`
- `resources/views/backend/dashboard/inhouse_top_brands.blade.php`
- `resources/views/backend/dashboard/inhouse_top_categories.blade.php`
- `resources/views/backend/dashboard/top_brands_products_section.blade.php`
- `resources/views/backend/dashboard/top_category_products_section.blade.php`
- `resources/views/backend/dashboard/top_sellers_products_section.blade.php`
- `resources/views/backend/delivery_boys/cancel_request_list.blade.php`
- `resources/views/backend/delivery_boys/create.blade.php`
- `resources/views/backend/delivery_boys/delivery_boy_configure.blade.php`
- `resources/views/backend/delivery_boys/delivery_boys_collection_list.blade.php`
- `resources/views/backend/delivery_boys/delivery_boys_payment_list.blade.php`
- `resources/views/backend/delivery_boys/delivery_earning_form.blade.php`
- `resources/views/backend/delivery_boys/edit.blade.php`
- `resources/views/backend/delivery_boys/index.blade.php`
- `resources/views/backend/delivery_boys/order_collection_form.blade.php`
- `resources/views/backend/downloads/brand.blade.php`
- `resources/views/backend/downloads/category.blade.php`
- `resources/views/backend/downloads/user.blade.php`
- `resources/views/backend/font_family.blade.php`
- `resources/views/backend/gmc/index.blade.php`
- `resources/views/backend/gmc/products_table.blade.php`
- `resources/views/backend/inc/admin_nav.blade.php`
- `resources/views/backend/inc/admin_sidenav.blade.php`
- `resources/views/backend/invoices/invoice.blade.php`
- `resources/views/backend/invoices/thermal_invoice.blade.php`
- `resources/views/backend/layouts/app.blade.php`
- `resources/views/backend/layouts/blank.blade.php`
- `resources/views/backend/layouts/layout.blade.php`
- `resources/views/backend/marketing_analytics/dashboard.blade.php`
- `resources/views/backend/marketing/coupons/coupon_product_list.blade.php`
- `resources/views/backend/marketing/coupons/create.blade.php`
- `resources/views/backend/marketing/coupons/edit.blade.php`
- `resources/views/backend/marketing/coupons/index.blade.php`
- `resources/views/backend/marketing/coupons/table.blade.php`
- `resources/views/backend/marketing/custom_alert/create.blade.php`
- `resources/views/backend/marketing/custom_alert/edit.blade.php`
- `resources/views/backend/marketing/custom_alert/index.blade.php`
- `resources/views/backend/marketing/custom_product_visitors.blade.php`
- `resources/views/backend/marketing/custom_sale_alert/edit.blade.php`
- `resources/views/backend/marketing/custom_sale_alert/index.blade.php`
- `resources/views/backend/marketing/dashboard.blade.php`
- `resources/views/backend/marketing/dynamic_popup/create.blade.php`
- `resources/views/backend/marketing/dynamic_popup/edit.blade.php`
- `resources/views/backend/marketing/dynamic_popup/index.blade.php`
- `resources/views/backend/marketing/flash_deals/ajax_add_flash_sale_modal.blade.php`
- `resources/views/backend/marketing/flash_deals/create.blade.php`
- `resources/views/backend/marketing/flash_deals/edit.blade.php`
- `resources/views/backend/marketing/flash_deals/flash_deal_discount_edit.blade.php`
- `resources/views/backend/marketing/flash_deals/flash_deal_discount.blade.php`
- `resources/views/backend/marketing/flash_deals/flash_deal_product_list.blade.php`
- `resources/views/backend/marketing/flash_deals/index.blade.php`
- `resources/views/backend/marketing/flash_deals/table.blade.php`
- `resources/views/backend/marketing/newsletters/index.blade.php`
- `resources/views/backend/marketing/subscribers/index.blade.php`
- `resources/views/backend/note/ajax_add_note_modal.blade.php`
- `resources/views/backend/note/create.blade.php`
- `resources/views/backend/note/edit.blade.php`
- `resources/views/backend/note/get_notes.blade.php`
- `resources/views/backend/note/index.blade.php`
- `resources/views/backend/note/partials/carousel.blade.php`
- `resources/views/backend/note/table.blade.php`
- `resources/views/backend/notification/custom_notification_history.blade.php`
- `resources/views/backend/notification/custom_notification.blade.php`
- `resources/views/backend/notification/custom_notified_customers_list.blade.php`
- `resources/views/backend/notification/index.blade.php`
- `resources/views/backend/notification/notification_types/edit.blade.php`
- `resources/views/backend/notification/notification_types/index.blade.php`
- `resources/views/backend/notification/settings.blade.php`
- `resources/views/backend/notification/view_all_notication_modal.blade.php`
- `resources/views/backend/otp_systems/configurations/index.blade.php`
- `resources/views/backend/otp_systems/configurations/login_configuration.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/fast2sms.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/mimo.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/mimsms.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/msegat.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/nexmo.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/sparrow.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/ssl_wireless.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/twillo.blade.php`
- `resources/views/backend/otp_systems/configurations/partials/zender.blade.php`
- `resources/views/backend/otp_systems/configurations/sms_templates.blade.php`
- `resources/views/backend/otp_systems/sms/index.blade.php`
- `resources/views/backend/pos/cart.blade.php`
- `resources/views/backend/pos/guest_shipping_address.blade.php`
- `resources/views/backend/pos/index.blade.php`
- `resources/views/backend/pos/order_summary.blade.php`
- `resources/views/backend/pos/pos_activation.blade.php`
- `resources/views/backend/pos/products.blade.php`
- `resources/views/backend/pos/shipping_address.blade.php`
- `resources/views/backend/pos/thermal_invoice.blade.php`
- `resources/views/backend/pos/variants.blade.php`
- `resources/views/backend/product/attribute/ajax_add_attribute_modal.blade.php`
- `resources/views/backend/product/attribute/attribute_value/edit.blade.php`
- `resources/views/backend/product/attribute/attribute_value/index.blade.php`
- `resources/views/backend/product/attribute/create.blade.php`
- `resources/views/backend/product/attribute/edit.blade.php`
- `resources/views/backend/product/attribute/index.blade.php`
- `resources/views/backend/product/attribute/table.blade.php`
- `resources/views/backend/product/brand_bulk_upload/index.blade.php`
- `resources/views/backend/product/brands/ajax_add_brand_modal.blade.php`
- `resources/views/backend/product/brands/brand_table.blade.php`
- `resources/views/backend/product/brands/create.blade.php`
- `resources/views/backend/product/brands/details.blade.php`
- `resources/views/backend/product/brands/edit.blade.php`
- `resources/views/backend/product/brands/index.blade.php`
- `resources/views/backend/product/bulk_upload/index.blade.php`
- `resources/views/backend/product/categories/ajax_add_category_modal.blade.php`
- `resources/views/backend/product/categories/categories_option_edit.blade.php`
- `resources/views/backend/product/categories/categories_option.blade.php`
- `resources/views/backend/product/categories/categories_table.blade.php`
- `resources/views/backend/product/categories/child_category_edit.blade.php`
- `resources/views/backend/product/categories/create.blade.php`
- `resources/views/backend/product/categories/details.blade.php`
- `resources/views/backend/product/categories/edit.blade.php`
- `resources/views/backend/product/categories/index.blade.php`
- `resources/views/backend/product/category_bulk_upload/index.blade.php`
- `resources/views/backend/product/category_wise_discount/set_discount.blade.php`
- `resources/views/backend/product/category_wise_discount/table.blade.php`
- `resources/views/backend/product/category_wise_refund/set_refund.blade.php`
- `resources/views/backend/product/category_wise_refund/table.blade.php`
- `resources/views/backend/product/color/ajax_add_color_modal.blade.php`
- `resources/views/backend/product/color/create.blade.php`
- `resources/views/backend/product/color/edit.blade.php`
- `resources/views/backend/product/color/index.blade.php`
- `resources/views/backend/product/color/table.blade.php`
- `resources/views/backend/product/custom_label/custom_label_create.blade.php`
- `resources/views/backend/product/custom_label/custom_label_edit.blade.php`
- `resources/views/backend/product/custom_label/custom_label_list.blade.php`
- `resources/views/backend/product/custom_label/custom_label_product_list.blade.php`
- `resources/views/backend/product/custom_label/partials/table.blade.php`
- `resources/views/backend/product/custom_label/products_edit.blade.php`
- `resources/views/backend/product/custom_label/products.blade.php`
- `resources/views/backend/product/digital_products/create.blade.php`
- `resources/views/backend/product/digital_products/edit.blade.php`
- `resources/views/backend/product/digital_products/index.blade.php`
- `resources/views/backend/product/measurementPoints/ajax_add_measurement_point_modal.blade.php`
- `resources/views/backend/product/measurementPoints/create.blade.php`
- `resources/views/backend/product/measurementPoints/edit.blade.php`
- `resources/views/backend/product/measurementPoints/index.blade.php`
- `resources/views/backend/product/measurementPoints/table.blade.php`
- `resources/views/backend/product/products/child_category.blade.php`
- `resources/views/backend/product/products/create.blade.php`
- `resources/views/backend/product/products/dashboard.blade.php`
- `resources/views/backend/product/products/edit.blade.php`
- `resources/views/backend/product/products/index.blade.php`
- `resources/views/backend/product/products/products_table.blade.php`
- `resources/views/backend/product/products/show_stock.blade.php`
- `resources/views/backend/product/products/sku_combinations_edit.blade.php`
- `resources/views/backend/product/products/sku_combinations.blade.php`
- `resources/views/backend/product/products/smartBar.blade.php`
- `resources/views/backend/product/reviews/create_custom_review.blade.php`
- `resources/views/backend/product/reviews/detail_reviews_table.blade.php`
- `resources/views/backend/product/reviews/detail_reviews.blade.php`
- `resources/views/backend/product/reviews/edit_custom_review.blade.php`
- `resources/views/backend/product/reviews/get_review_product_by_category.blade.php`
- `resources/views/backend/product/reviews/index.blade.php`
- `resources/views/backend/product/reviews/table.blade.php`
- `resources/views/backend/product/sizeCharts/create.blade.php`
- `resources/views/backend/product/sizeCharts/edit.blade.php`
- `resources/views/backend/product/sizeCharts/index.blade.php`
- `resources/views/backend/product/sizeCharts/product_select_right_canvas.blade.php`
- `resources/views/backend/product/sizeCharts/products_search.blade.php`
- `resources/views/backend/product/sizeCharts/show.blade.php`
- `resources/views/backend/product/sizeCharts/size_combination_edit.blade.php`
- `resources/views/backend/product/sizeCharts/size_combination.blade.php`
- `resources/views/backend/product/sizeCharts/table.blade.php`
- `resources/views/backend/product/units/ajax_add_unit_modal.blade.php`
- `resources/views/backend/product/units/create.blade.php`
- `resources/views/backend/product/units/edit.blade.php`
- `resources/views/backend/product/units/index.blade.php`
- `resources/views/backend/product/units/table.blade.php`
- `resources/views/backend/product/warranties/ajax_add_warranty_modal.blade.php`
- `resources/views/backend/product/warranties/create.blade.php`
- `resources/views/backend/product/warranties/edit.blade.php`
- `resources/views/backend/product/warranties/index.blade.php`
- `resources/views/backend/product/warranties/table.blade.php`
- `resources/views/backend/promotion_and_offers/dashboard.blade.php`
- `resources/views/backend/promotion_and_offers/filter.blade.php`
- `resources/views/backend/promotion_and_offers/index.blade.php`
- `resources/views/backend/promotion_and_offers/product_select_right_canvas.blade.php`
- `resources/views/backend/promotion_and_offers/products_search.blade.php`
- `resources/views/backend/promotion_and_offers/seller_filter.blade.php`
- `resources/views/backend/promotion_and_offers/seller_index.blade.php`
- `resources/views/backend/promotion_and_offers/todays_deal/index.blade.php`
- `resources/views/backend/promotion_and_offers/todays_deal/offcanvas.blade.php`
- `resources/views/backend/promotion_and_offers/todays_deal/products_search.blade.php`
- `resources/views/backend/reports/ai_token_usage.blade.php`
- `resources/views/backend/reports/commission_history_report.blade.php`
- `resources/views/backend/reports/earning_payout_report.blade.php`
- `resources/views/backend/reports/google_analytics.blade.php`
- `resources/views/backend/reports/in_house_sale_report.blade.php`
- `resources/views/backend/reports/partials/commission_history_section.blade.php`
- `resources/views/backend/reports/seller_sale_report.blade.php`
- `resources/views/backend/reports/stock_report.blade.php`
- `resources/views/backend/reports/user_search_report.blade.php`
- `resources/views/backend/reports/wallet_history_report.blade.php`
- `resources/views/backend/reports/wish_report.blade.php`
- `resources/views/backend/sales/index.blade.php`
- `resources/views/backend/sales/manage_order_modal.blade.php`
- `resources/views/backend/sales/orders_table.blade.php`
- `resources/views/backend/sales/show.blade.php`
- `resources/views/backend/sellers/all_seller_table.blade.php`
- `resources/views/backend/sellers/category_wise_commission/set_commission.blade.php`
- `resources/views/backend/sellers/create.blade.php`
- `resources/views/backend/sellers/edit.blade.php`
- `resources/views/backend/sellers/index.blade.php`
- `resources/views/backend/sellers/payment_histories/index.blade.php`
- `resources/views/backend/sellers/payment_histories/table.blade.php`
- `resources/views/backend/sellers/payment_modal.blade.php`
- `resources/views/backend/sellers/payment_table.blade.php`
- `resources/views/backend/sellers/payment.blade.php`
- `resources/views/backend/sellers/pending_seller_table.blade.php`
- `resources/views/backend/sellers/pending_seller.blade.php`
- `resources/views/backend/sellers/profile_modal.blade.php`
- `resources/views/backend/sellers/profile/index.blade.php`
- `resources/views/backend/sellers/profile/seller_documents.blade.php`
- `resources/views/backend/sellers/profile/seller_orders.blade.php`
- `resources/views/backend/sellers/profile/seller_overview.blade.php`
- `resources/views/backend/sellers/profile/seller_payments.blade.php`
- `resources/views/backend/sellers/profile/seller_products.blade.php`
- `resources/views/backend/sellers/seller_based_commission/set_commission.blade.php`
- `resources/views/backend/sellers/seller_commission/index.blade.php`
- `resources/views/backend/sellers/seller_verification_form/index.blade.php`
- `resources/views/backend/sellers/seller_withdraw_requests/index.blade.php`
- `resources/views/backend/sellers/seller_withdraw_requests/payment_modal.blade.php`
- `resources/views/backend/sellers/seller_withdraw_requests/table.blade.php`
- `resources/views/backend/sellers/seller_withdraw_requests/withdraw_message_modal.blade.php`
- `resources/views/backend/sellers/verification_info_modal.blade.php`
- `resources/views/backend/sellers/verification.blade.php`
- `resources/views/backend/setup_configurations/activation.blade.php`
- `resources/views/backend/setup_configurations/ai_configurations/add_edit.blade.php`
- `resources/views/backend/setup_configurations/ai_configurations/ai_config.blade.php`
- `resources/views/backend/setup_configurations/ai_configurations/prompt_templates.blade.php`
- `resources/views/backend/setup_configurations/areas/edit.blade.php`
- `resources/views/backend/setup_configurations/areas/index.blade.php`
- `resources/views/backend/setup_configurations/box_size/create.blade.php`
- `resources/views/backend/setup_configurations/box_size/edit.blade.php`
- `resources/views/backend/setup_configurations/box_size/index.blade.php`
- `resources/views/backend/setup_configurations/box_size/table.blade.php`
- `resources/views/backend/setup_configurations/business_settings.blade.php`
- `resources/views/backend/setup_configurations/carriers/create.blade.php`
- `resources/views/backend/setup_configurations/carriers/edit.blade.php`
- `resources/views/backend/setup_configurations/carriers/index.blade.php`
- `resources/views/backend/setup_configurations/cities/create.blade.php`
- `resources/views/backend/setup_configurations/cities/edit.blade.php`
- `resources/views/backend/setup_configurations/cities/index.blade.php`
- `resources/views/backend/setup_configurations/countries/index.blade.php`
- `resources/views/backend/setup_configurations/currencies/create.blade.php`
- `resources/views/backend/setup_configurations/currencies/edit.blade.php`
- `resources/views/backend/setup_configurations/currencies/index.blade.php`
- `resources/views/backend/setup_configurations/custom_script.blade.php`
- `resources/views/backend/setup_configurations/email_templates/edit.blade.php`
- `resources/views/backend/setup_configurations/email_templates/index.blade.php`
- `resources/views/backend/setup_configurations/email_templates/table.blade.php`
- `resources/views/backend/setup_configurations/facebook_chat.blade.php`
- `resources/views/backend/setup_configurations/facebook_configuration/catalogue_configuration.blade.php`
- `resources/views/backend/setup_configurations/facebook_configuration/facebook_comment.blade.php`
- `resources/views/backend/setup_configurations/facebook_configuration/pixel_analytics.blade.php`
- `resources/views/backend/setup_configurations/facebook_configuration/pixel_capi.blade.php`
- `resources/views/backend/setup_configurations/file_system.blade.php`
- `resources/views/backend/setup_configurations/general_settings.blade.php`
- `resources/views/backend/setup_configurations/general.blade.php`
- `resources/views/backend/setup_configurations/global_seo.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/gmc_configuration.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/google_analytics.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/google_firebase.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/google_map.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/google_recaptcha.blade.php`
- `resources/views/backend/setup_configurations/google_configuration/google_tag_manager.blade.php`
- `resources/views/backend/setup_configurations/invoice_config.blade.php`
- `resources/views/backend/setup_configurations/languages/app_translation.blade.php`
- `resources/views/backend/setup_configurations/languages/create.blade.php`
- `resources/views/backend/setup_configurations/languages/edit.blade.php`
- `resources/views/backend/setup_configurations/languages/index.blade.php`
- `resources/views/backend/setup_configurations/languages/language_view.blade.php`
- `resources/views/backend/setup_configurations/order_config.blade.php`
- `resources/views/backend/setup_configurations/order_configuration/index.blade.php`
- `resources/views/backend/setup_configurations/order_tracking.blade.php`
- `resources/views/backend/setup_configurations/payment_method/index.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/aamarpay.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/authorizenet.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/bkash.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/instamojo.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/iyzico.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/mercadopago.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/nagad.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/ngenius.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/payhere.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/payku.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/paymob.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/paypal.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/paystack.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/razorpay.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/sslcommerz.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/stripe.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/tap.blade.php`
- `resources/views/backend/setup_configurations/payment_method/partials/voguepay.blade.php`
- `resources/views/backend/setup_configurations/pickup_point/create.blade.php`
- `resources/views/backend/setup_configurations/pickup_point/edit.blade.php`
- `resources/views/backend/setup_configurations/pickup_point/index.blade.php`
- `resources/views/backend/setup_configurations/pickup/pickup_address_create.blade.php`
- `resources/views/backend/setup_configurations/pickup/pickup_address_edit.blade.php`
- `resources/views/backend/setup_configurations/pickup/pickup_address_list.blade.php`
- `resources/views/backend/setup_configurations/pickup/pickup_address_table.blade.php`
- `resources/views/backend/setup_configurations/shipping_configuration/index.blade.php`
- `resources/views/backend/setup_configurations/shipping_configuration/shipping_method.blade.php`
- `resources/views/backend/setup_configurations/shipping_label.blade.php`
- `resources/views/backend/setup_configurations/smtp_settings.blade.php`
- `resources/views/backend/setup_configurations/social_login.blade.php`
- `resources/views/backend/setup_configurations/states/edit.blade.php`
- `resources/views/backend/setup_configurations/states/index.blade.php`
- `resources/views/backend/setup_configurations/tax/create.blade.php`
- `resources/views/backend/setup_configurations/tax/edit.blade.php`
- `resources/views/backend/setup_configurations/tax/index.blade.php`
- `resources/views/backend/setup_configurations/thermal_printer.blade.php`
- `resources/views/backend/setup_configurations/whatsapp_chat.blade.php`
- `resources/views/backend/setup_configurations/zones/create.blade.php`
- `resources/views/backend/setup_configurations/zones/edit.blade.php`
- `resources/views/backend/setup_configurations/zones/index.blade.php`
- `resources/views/backend/shipping_labels/bulk_shipping_label_print.blade.php`
- `resources/views/backend/shipping_labels/shipping_label_mini.blade.php`
- `resources/views/backend/shipping_labels/shipping_label_small.blade.php`
- `resources/views/backend/shipping_labels/shipping_label.blade.php`
- `resources/views/backend/shipping_system/index.blade.php`
- `resources/views/backend/staff/staff_roles/create.blade.php`
- `resources/views/backend/staff/staff_roles/edit.blade.php`
- `resources/views/backend/staff/staff_roles/index.blade.php`
- `resources/views/backend/staff/staffs/create.blade.php`
- `resources/views/backend/staff/staffs/edit.blade.php`
- `resources/views/backend/staff/staffs/index.blade.php`
- `resources/views/backend/support/contact/contacts.blade.php`
- `resources/views/backend/support/contact/query_modal.blade.php`
- `resources/views/backend/support/contact/reply_modal.blade.php`
- `resources/views/backend/support/conversations/index.blade.php`
- `resources/views/backend/support/conversations/show.blade.php`
- `resources/views/backend/support/product_query/index.blade.php`
- `resources/views/backend/support/product_query/show.blade.php`
- `resources/views/backend/support/seller_requests/index.blade.php`
- `resources/views/backend/support/seller_requests/table.blade.php`
- `resources/views/backend/support/support_tickets/index.blade.php`
- `resources/views/backend/support/support_tickets/show.blade.php`
- `resources/views/backend/system/import_demo_data.blade.php`
- `resources/views/backend/system/server_status.blade.php`
- `resources/views/backend/system/sitemap_generator.blade.php`
- `resources/views/backend/system/update.blade.php`
- `resources/views/backend/uploaded_files/create.blade.php`
- `resources/views/backend/uploaded_files/index.blade.php`
- `resources/views/backend/uploaded_files/info.blade.php`
- `resources/views/backend/website_settings/appearance.blade.php`
- `resources/views/backend/website_settings/authentication_layout_settings.blade.php`
- `resources/views/backend/website_settings/banners_and_sliders.blade.php`
- `resources/views/backend/website_settings/dashboard.blade.php`
- `resources/views/backend/website_settings/footer.blade.php`
- `resources/views/backend/website_settings/header.blade.php`
- `resources/views/backend/website_settings/logo_and_favicon.blade.php`
- `resources/views/backend/website_settings/manage_admin_panel.blade.php`
- `resources/views/backend/website_settings/pages/classic/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/contact_us_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/create.blade.php`
- `resources/views/backend/website_settings/pages/edit.blade.php`
- `resources/views/backend/website_settings/pages/element/edit.blade.php`
- `resources/views/backend/website_settings/pages/element/element_style/edit.blade.php`
- `resources/views/backend/website_settings/pages/element/element_style/index.blade.php`
- `resources/views/backend/website_settings/pages/element/element_type/edit.blade.php`
- `resources/views/backend/website_settings/pages/element/element_type/index.blade.php`
- `resources/views/backend/website_settings/pages/element/index.blade.php`
- `resources/views/backend/website_settings/pages/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/index.blade.php`
- `resources/views/backend/website_settings/pages/megamart/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/metro/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/minima/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/nexa/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/reclassic/home_page_edit.blade.php`
- `resources/views/backend/website_settings/pages/thecore/home_page_edit.blade.php`
- `resources/views/backend/website_settings/product_details_section.blade.php`
- `resources/views/backend/website_settings/select_all_category_layout.blade.php`
- `resources/views/backend/website_settings/select_footer.blade.php`
- `resources/views/backend/website_settings/select_header.blade.php`
- `resources/views/backend/website_settings/select_homepage.blade.php`
- `resources/views/backend/website_settings/select_megamenu.blade.php`
- `resources/views/backend/website_settings/system_setup.blade.php`
- `resources/views/backend/website_settings/topBanner/top_banner_create.blade.php`
- `resources/views/backend/website_settings/topBanner/top_banner_edit.blade.php`
- `resources/views/backend/website_settings/topBanner/top_banner_list.blade.php`
- `resources/views/backend/website_settings/topBanner/top_banner_setting.blade.php`

### `categories` (1)

- `resources/views/categories/child_category.blade.php`

### `club_points` (6)

- `resources/views/club_points/club_point_details.blade.php`
- `resources/views/club_points/config.blade.php`
- `resources/views/club_points/frontend/index.blade.php`
- `resources/views/club_points/index.blade.php`
- `resources/views/club_points/product_point_edit.blade.php`
- `resources/views/club_points/set_point.blade.php`

### `components` (2)

- `resources/views/components/notification.blade.php`
- `resources/views/components/unread_notification.blade.php`

### `delivery_boys` (17)

- `resources/views/delivery_boys/assigned_delivery.blade.php`
- `resources/views/delivery_boys/cancel_request_list.blade.php`
- `resources/views/delivery_boys/cancel_request_modal.blade.php`
- `resources/views/delivery_boys/cancelled_delivery.blade.php`
- `resources/views/delivery_boys/completed_delivery.blade.php`
- `resources/views/delivery_boys/dashboard.blade.php`
- `resources/views/delivery_boys/inc/delivery_boy_sidenav.blade.php`
- `resources/views/delivery_boys/inc/footer.blade.php`
- `resources/views/delivery_boys/inc/nav.blade.php`
- `resources/views/delivery_boys/layouts/app.blade.php`
- `resources/views/delivery_boys/on_the_way_delivery.blade.php`
- `resources/views/delivery_boys/order_detail.blade.php`
- `resources/views/delivery_boys/pending_delivery.blade.php`
- `resources/views/delivery_boys/pickup_delivery.blade.php`
- `resources/views/delivery_boys/profile.blade.php`
- `resources/views/delivery_boys/total_collection_list.blade.php`
- `resources/views/delivery_boys/total_earning_list.blade.php`

### `emails` (10)

- `resources/views/emails/app_verification.blade.php`
- `resources/views/emails/auction_bid.blade.php`
- `resources/views/emails/contact.blade.php`
- `resources/views/emails/conversation.blade.php`
- `resources/views/emails/guest_account_opening.blade.php`
- `resources/views/emails/index.blade.php`
- `resources/views/emails/invoice.blade.php`
- `resources/views/emails/newsletter.blade.php`
- `resources/views/emails/support.blade.php`
- `resources/views/emails/verification.blade.php`

### `errors` (4)

- `resources/views/errors/403.blade.php`
- `resources/views/errors/404.blade.php`
- `resources/views/errors/500.blade.php`
- `resources/views/errors/503.blade.php`

### `footer` (3)

- `resources/views/footer/footer1.blade.php`
- `resources/views/footer/footer2.blade.php`
- `resources/views/footer/footer3.blade.php`

### `frontend` (247)

- `resources/views/frontend/all_brand.blade.php`
- `resources/views/frontend/all_category.blade.php`
- `resources/views/frontend/authorize_net/pay.blade.php`
- `resources/views/frontend/best_selling.blade.php`
- `resources/views/frontend/bkash/fail.blade.php`
- `resources/views/frontend/blog/details.blade.php`
- `resources/views/frontend/blog/listing.blade.php`
- `resources/views/frontend/checkout.blade.php`
- `resources/views/frontend/classic/index.blade.php`
- `resources/views/frontend/classic/partials/best_sellers_section.blade.php`
- `resources/views/frontend/classic/partials/best_selling_section.blade.php`
- `resources/views/frontend/classic/partials/category_menu.blade.php`
- `resources/views/frontend/classic/partials/featured_products_section.blade.php`
- `resources/views/frontend/classic/partials/home_categories_section.blade.php`
- `resources/views/frontend/classic/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/classic/partials/newest_products_section.blade.php`
- `resources/views/frontend/classic/partials/preorder_products_section.blade.php`
- `resources/views/frontend/classic/partials/product_box_1.blade.php`
- `resources/views/frontend/classic/partials/todays_deal.blade.php`
- `resources/views/frontend/contact_us_page.blade.php`
- `resources/views/frontend/coupons.blade.php`
- `resources/views/frontend/custom_page.blade.php`
- `resources/views/frontend/customer_product_details.blade.php`
- `resources/views/frontend/customer_product_listing.blade.php`
- `resources/views/frontend/delivery_info.blade.php`
- `resources/views/frontend/deliveryboy_login.blade.php`
- `resources/views/frontend/digital_product_details.blade.php`
- `resources/views/frontend/featured_products.blade.php`
- `resources/views/frontend/flash_deal_details.blade.php`
- `resources/views/frontend/flash_deal/all_flash_deal_list.blade.php`
- `resources/views/frontend/google_recaptcha/app_recaptcha.blade.php`
- `resources/views/frontend/handle_demo_login.blade.php`
- `resources/views/frontend/inc/demo_nav.blade.php`
- `resources/views/frontend/inc/floating_buttons.blade.php`
- `resources/views/frontend/inc/footer.blade.php`
- `resources/views/frontend/inc/nav.blade.php`
- `resources/views/frontend/inc/user_side_nav.blade.php`
- `resources/views/frontend/inhouse_products.blade.php`
- `resources/views/frontend/instamojo/instamojo.blade.php`
- `resources/views/frontend/layouts/app.blade.php`
- `resources/views/frontend/layouts/user_panel.blade.php`
- `resources/views/frontend/m_custom_page.blade.php`
- `resources/views/frontend/megamart/index.blade.php`
- `resources/views/frontend/megamart/partials/best_sellers_section.blade.php`
- `resources/views/frontend/megamart/partials/best_selling_section.blade.php`
- `resources/views/frontend/megamart/partials/category_menu.blade.php`
- `resources/views/frontend/megamart/partials/featured_products_section.blade.php`
- `resources/views/frontend/megamart/partials/home_categories_section.blade.php`
- `resources/views/frontend/megamart/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/megamart/partials/newest_products_section.blade.php`
- `resources/views/frontend/megamart/partials/preorder_product_box_1.blade.php`
- `resources/views/frontend/megamart/partials/preorder_products_section.blade.php`
- `resources/views/frontend/megamart/partials/product_box_1.blade.php`
- `resources/views/frontend/megamart/partials/product_box_2.blade.php`
- `resources/views/frontend/megamart/partials/todays_deal.blade.php`
- `resources/views/frontend/metro/index.blade.php`
- `resources/views/frontend/metro/partials/best_sellers_section.blade.php`
- `resources/views/frontend/metro/partials/best_selling_section.blade.php`
- `resources/views/frontend/metro/partials/category_menu.blade.php`
- `resources/views/frontend/metro/partials/featured_products_section.blade.php`
- `resources/views/frontend/metro/partials/home_categories_section.blade.php`
- `resources/views/frontend/metro/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/metro/partials/newest_products_section.blade.php`
- `resources/views/frontend/metro/partials/preorder_products_section.blade.php`
- `resources/views/frontend/metro/partials/product_box_1.blade.php`
- `resources/views/frontend/metro/partials/product_box_2.blade.php`
- `resources/views/frontend/metro/partials/todays_deal.blade.php`
- `resources/views/frontend/minima/index.blade.php`
- `resources/views/frontend/minima/partials/best_sellers_section.blade.php`
- `resources/views/frontend/minima/partials/best_selling_section.blade.php`
- `resources/views/frontend/minima/partials/category_menu.blade.php`
- `resources/views/frontend/minima/partials/featured_products_section.blade.php`
- `resources/views/frontend/minima/partials/home_categories_section.blade.php`
- `resources/views/frontend/minima/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/minima/partials/newest_products_section.blade.php`
- `resources/views/frontend/minima/partials/preorder_products_section.blade.php`
- `resources/views/frontend/minima/partials/product_box_1.blade.php`
- `resources/views/frontend/minima/partials/product_box_2.blade.php`
- `resources/views/frontend/minima/partials/todays_deal.blade.php`
- `resources/views/frontend/nexa/index.blade.php`
- `resources/views/frontend/nexa/partials/best_sellers_section.blade.php`
- `resources/views/frontend/nexa/partials/best_selling_section.blade.php`
- `resources/views/frontend/nexa/partials/category_menu.blade.php`
- `resources/views/frontend/nexa/partials/featured_products_section.blade.php`
- `resources/views/frontend/nexa/partials/featured_products.blade.php`
- `resources/views/frontend/nexa/partials/home_categories_section.blade.php`
- `resources/views/frontend/nexa/partials/home_product_box.blade.php`
- `resources/views/frontend/nexa/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/nexa/partials/newest_products_section.blade.php`
- `resources/views/frontend/nexa/partials/preorder_products_section.blade.php`
- `resources/views/frontend/nexa/partials/product_box_1.blade.php`
- `resources/views/frontend/nexa/partials/todays_deal.blade.php`
- `resources/views/frontend/order_confirmed.blade.php`
- `resources/views/frontend/partials/account_delete_modal.blade.php`
- `resources/views/frontend/partials/address/address_edit_modal.blade.php`
- `resources/views/frontend/partials/address/address_js.blade.php`
- `resources/views/frontend/partials/address/address_modal.blade.php`
- `resources/views/frontend/partials/address/billing_address_edit_modal.blade.php`
- `resources/views/frontend/partials/address/billing_address_modal.blade.php`
- `resources/views/frontend/partials/cart_details.blade.php`
- `resources/views/frontend/partials/cart_summary.blade.php`
- `resources/views/frontend/partials/cart/addedToCart.blade.php`
- `resources/views/frontend/partials/cart/addToCart.blade.php`
- `resources/views/frontend/partials/cart/auctionProductAlredayAddedCart.blade.php`
- `resources/views/frontend/partials/cart/cart_details.blade.php`
- `resources/views/frontend/partials/cart/cart_summary.blade.php`
- `resources/views/frontend/partials/cart/cart.blade.php`
- `resources/views/frontend/partials/cart/delivery_info_details.blade.php`
- `resources/views/frontend/partials/cart/delivery_info.blade.php`
- `resources/views/frontend/partials/cart/guest_shipping_info.blade.php`
- `resources/views/frontend/partials/cart/payment_info.blade.php`
- `resources/views/frontend/partials/cart/selectVariantCanvas.blade.php`
- `resources/views/frontend/partials/cart/shipping_info.blade.php`
- `resources/views/frontend/partials/category_elements.blade.php`
- `resources/views/frontend/partials/compare.blade.php`
- `resources/views/frontend/partials/compareText.blade.php`
- `resources/views/frontend/partials/coupon_box.blade.php`
- `resources/views/frontend/partials/google_map.blade.php`
- `resources/views/frontend/partials/image_viewer.blade.php`
- `resources/views/frontend/partials/login_modal.blade.php`
- `resources/views/frontend/partials/mega_sub_items.blade.php`
- `resources/views/frontend/partials/messages.blade.php`
- `resources/views/frontend/partials/minQtyNotSatisfied.blade.php`
- `resources/views/frontend/partials/modal.blade.php`
- `resources/views/frontend/partials/outOfStockCart.blade.php`
- `resources/views/frontend/partials/payment_information/ajax_payment_information_edit_modal.blade.php`
- `resources/views/frontend/partials/payment_information/ajax_payment_information_modal.blade.php`
- `resources/views/frontend/partials/payment_information/payment_info.blade.php`
- `resources/views/frontend/partials/payment_information/payment_information_edit_modal.blade.php`
- `resources/views/frontend/partials/payment_information/payment_information_js.blade.php`
- `resources/views/frontend/partials/payment_information/payment_information_modal.blade.php`
- `resources/views/frontend/partials/pick_up_points.blade.php`
- `resources/views/frontend/partials/price_variations.blade.php`
- `resources/views/frontend/partials/product_query_pagination.blade.php`
- `resources/views/frontend/partials/removeAuctionProductFromCart.blade.php`
- `resources/views/frontend/partials/search_content.blade.php`
- `resources/views/frontend/partials/wallet_modal.blade.php`
- `resources/views/frontend/partials/wishlist.blade.php`
- `resources/views/frontend/partials/wishlistText.blade.php`
- `resources/views/frontend/partials/withdraw_message_modal.blade.php`
- `resources/views/frontend/payhere/checkout_form.blade.php`
- `resources/views/frontend/payhere/customer_package_form.blade.php`
- `resources/views/frontend/payhere/order_re_payment_form.blade.php`
- `resources/views/frontend/payhere/seller_package_form.blade.php`
- `resources/views/frontend/payhere/wallet_form.blade.php`
- `resources/views/frontend/payment_select.blade.php`
- `resources/views/frontend/payment/bkash_app.blade.php`
- `resources/views/frontend/payment/iyzico.blade.php`
- `resources/views/frontend/payment/mercadopago.blade.php`
- `resources/views/frontend/payment/stripe_app.blade.php`
- `resources/views/frontend/payment/stripe.blade.php`
- `resources/views/frontend/policies/privacypolicy.blade.php`
- `resources/views/frontend/policies/returnpolicy.blade.php`
- `resources/views/frontend/policies/sellerpolicy.blade.php`
- `resources/views/frontend/policies/supportpolicy.blade.php`
- `resources/views/frontend/policies/terms.blade.php`
- `resources/views/frontend/product_box_for_listing_page.blade.php`
- `resources/views/frontend/product_details.blade.php`
- `resources/views/frontend/product_details/description.blade.php`
- `resources/views/frontend/product_details/details.blade.php`
- `resources/views/frontend/product_details/frequently_bought_products.blade.php`
- `resources/views/frontend/product_details/frequently_bought_together.blade.php`
- `resources/views/frontend/product_details/frequently_brought_products.blade.php`
- `resources/views/frontend/product_details/from_this_seller_products.blade.php`
- `resources/views/frontend/product_details/image_gallery.blade.php`
- `resources/views/frontend/product_details/product_queries.blade.php`
- `resources/views/frontend/product_details/related_products.blade.php`
- `resources/views/frontend/product_details/review_section.blade.php`
- `resources/views/frontend/product_details/reviews.blade.php`
- `resources/views/frontend/product_details/seller_info.blade.php`
- `resources/views/frontend/product_details/top_selling_products.blade.php`
- `resources/views/frontend/product_listing_page_child_category_preorder.blade.php`
- `resources/views/frontend/product_listing_page_child_category.blade.php`
- `resources/views/frontend/product_listing_pagination.blade.php`
- `resources/views/frontend/product_listing_products.blade.php`
- `resources/views/frontend/product_listing.blade.php`
- `resources/views/frontend/razor_wallet/customer_package_payment_Razorpay.blade.php`
- `resources/views/frontend/razor_wallet/order_payment_Razorpay.blade.php`
- `resources/views/frontend/razor_wallet/order_re_payment_Razorpay.blade.php`
- `resources/views/frontend/razor_wallet/seller_package_payment_Razorpay.blade.php`
- `resources/views/frontend/razor_wallet/wallet_payment_Razorpay.blade.php`
- `resources/views/frontend/razorpay/order_payment.blade.php`
- `resources/views/frontend/razorpay/wallet_payment.blade.php`
- `resources/views/frontend/reclassic/index.blade.php`
- `resources/views/frontend/reclassic/partials/best_sellers_section.blade.php`
- `resources/views/frontend/reclassic/partials/best_selling_section.blade.php`
- `resources/views/frontend/reclassic/partials/category_menu.blade.php`
- `resources/views/frontend/reclassic/partials/featured_products_section.blade.php`
- `resources/views/frontend/reclassic/partials/home_categories_section.blade.php`
- `resources/views/frontend/reclassic/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/reclassic/partials/newest_products_section.blade.php`
- `resources/views/frontend/reclassic/partials/preorder_products_section.blade.php`
- `resources/views/frontend/reclassic/partials/product_box_1.blade.php`
- `resources/views/frontend/reclassic/partials/product_box_2.blade.php`
- `resources/views/frontend/reclassic/partials/todays_deal.blade.php`
- `resources/views/frontend/seller_shop_without_verification.blade.php`
- `resources/views/frontend/seller_shop.blade.php`
- `resources/views/frontend/shipping_info.blade.php`
- `resources/views/frontend/shop_listing.blade.php`
- `resources/views/frontend/smart_bar.blade.php`
- `resources/views/frontend/sourcing/media_search_controls.blade.php`
- `resources/views/frontend/sourcing/order_confirmation.blade.php`
- `resources/views/frontend/sourcing/product_details.blade.php`
- `resources/views/frontend/thecore/index.blade.php`
- `resources/views/frontend/thecore/partials/best_sellers_section.blade.php`
- `resources/views/frontend/thecore/partials/best_selling_section.blade.php`
- `resources/views/frontend/thecore/partials/category_menu.blade.php`
- `resources/views/frontend/thecore/partials/featured_products_section.blade.php`
- `resources/views/frontend/thecore/partials/featured_products.blade.php`
- `resources/views/frontend/thecore/partials/home_categories_section.blade.php`
- `resources/views/frontend/thecore/partials/home_product_box.blade.php`
- `resources/views/frontend/thecore/partials/last_view_product_box_1.blade.php`
- `resources/views/frontend/thecore/partials/newest_products_section.blade.php`
- `resources/views/frontend/thecore/partials/preorder_products_section.blade.php`
- `resources/views/frontend/thecore/partials/product_box_1.blade.php`
- `resources/views/frontend/thecore/partials/todays_deal.blade.php`
- `resources/views/frontend/todays_deal.blade.php`
- `resources/views/frontend/track_order.blade.php`
- `resources/views/frontend/user/conversations/index.blade.php`
- `resources/views/frontend/user/conversations/show.blade.php`
- `resources/views/frontend/user/customer_packages_lists.blade.php`
- `resources/views/frontend/user/customer/dashboard.blade.php`
- `resources/views/frontend/user/customer/followed_sellers.blade.php`
- `resources/views/frontend/user/customer/notification/index.blade.php`
- `resources/views/frontend/user/customer/product_edit.blade.php`
- `resources/views/frontend/user/customer/product_upload.blade.php`
- `resources/views/frontend/user/customer/products.blade.php`
- `resources/views/frontend/user/customer/wallet_recharge_success.blade.php`
- `resources/views/frontend/user/digital_purchase_history.blade.php`
- `resources/views/frontend/user/order_details_customer.blade.php`
- `resources/views/frontend/user/product_review_modal.blade.php`
- `resources/views/frontend/user/profile.blade.php`
- `resources/views/frontend/user/purchase_history_to_review.blade.php`
- `resources/views/frontend/user/purchase_history.blade.php`
- `resources/views/frontend/user/single_purchase_history.blade.php`
- `resources/views/frontend/user/support_ticket/index.blade.php`
- `resources/views/frontend/user/support_ticket/show.blade.php`
- `resources/views/frontend/user/view_wishlist.blade.php`
- `resources/views/frontend/user/wallet/index.blade.php`
- `resources/views/frontend/user/wallet/offline_recharge_modal.blade.php`
- `resources/views/frontend/view_cart.blade.php`
- `resources/views/frontend/view_compare.blade.php`
- `resources/views/frontend/voguepay/cart_payment_vogue.blade.php`
- `resources/views/frontend/voguepay/customer_package_payment_vogue.blade.php`
- `resources/views/frontend/voguepay/order_re_payment_vogue.blade.php`
- `resources/views/frontend/voguepay/seller_package_payment_vogue.blade.php`
- `resources/views/frontend/voguepay/wallet_payment_vogue.blade.php`

### `header` (7)

- `resources/views/header/header1.blade.php`
- `resources/views/header/header2.blade.php`
- `resources/views/header/header3.blade.php`
- `resources/views/header/header4.blade.php`
- `resources/views/header/header5.blade.php`
- `resources/views/header/header6.blade.php`
- `resources/views/header/header7.blade.php`

### `installation` (8)

- `resources/views/installation/common.blade.php`
- `resources/views/installation/step0.blade.php`
- `resources/views/installation/step1.blade.php`
- `resources/views/installation/step2.blade.php`
- `resources/views/installation/step3.blade.php`
- `resources/views/installation/step4.blade.php`
- `resources/views/installation/step5.blade.php`
- `resources/views/installation/step6.blade.php`

### `manual_payment_methods` (13)

- `resources/views/manual_payment_methods/create.blade.php`
- `resources/views/manual_payment_methods/customer_package_payment_request.blade.php`
- `resources/views/manual_payment_methods/edit.blade.php`
- `resources/views/manual_payment_methods/frontend/offline_customer_package_purchase_modal.blade.php`
- `resources/views/manual_payment_methods/frontend/offline_order_re_payment_modal.blade.php`
- `resources/views/manual_payment_methods/frontend/offline_seller_package_purchase_modal.blade.php`
- `resources/views/manual_payment_methods/frontend/payment_receipt_modal.blade.php`
- `resources/views/manual_payment_methods/frontend/payment_receipt.blade.php`
- `resources/views/manual_payment_methods/index.blade.php`
- `resources/views/manual_payment_methods/seller_package_payment_request.blade.php`
- `resources/views/manual_payment_methods/table.blade.php`
- `resources/views/manual_payment_methods/wallet_modal.blade.php`
- `resources/views/manual_payment_methods/wallet_request.blade.php`

### `modals` (8)

- `resources/views/modals/bulk_action_modal.blade.php`
- `resources/views/modals/bulk_delete_modal.blade.php`
- `resources/views/modals/delete_modal.blade.php`
- `resources/views/modals/loading_modal.blade.php`
- `resources/views/modals/note_modal.blade.php`
- `resources/views/modals/product_select_modal.blade.php`
- `resources/views/modals/products_select_modal.blade.php`
- `resources/views/modals/size_chart_show_modal.blade.php`

### `offcanvas` (2)

- `resources/views/offcanvas/products_select_right_canvas.blade.php`
- `resources/views/offcanvas/right_offcanvas.blade.php`

### `otp_systems` (11)

- `resources/views/otp_systems/frontend/auth/boxed/otp_verification.blade.php`
- `resources/views/otp_systems/frontend/auth/boxed/reset_with_phone.blade.php`
- `resources/views/otp_systems/frontend/auth/boxed/user_verification.blade.php`
- `resources/views/otp_systems/frontend/auth/focused/otp_verification.blade.php`
- `resources/views/otp_systems/frontend/auth/focused/reset_with_phone.blade.php`
- `resources/views/otp_systems/frontend/auth/focused/user_verification.blade.php`
- `resources/views/otp_systems/frontend/auth/free/otp_verification.blade.php`
- `resources/views/otp_systems/frontend/auth/free/reset_with_phone.blade.php`
- `resources/views/otp_systems/frontend/auth/free/user_verification.blade.php`
- `resources/views/otp_systems/frontend/guest_phone_otp_modal.blade.php`
- `resources/views/otp_systems/frontend/modal_cod_wallet_otp.blade.php`

### `partials` (17)

- `resources/views/partials/coupons/cart_base_coupon_edit.blade.php`
- `resources/views/partials/coupons/cart_base_coupon.blade.php`
- `resources/views/partials/coupons/product_base_coupon_edit.blade.php`
- `resources/views/partials/coupons/product_base_coupon.blade.php`
- `resources/views/partials/coupons/seller/cart_base_coupon_edit.blade.php`
- `resources/views/partials/coupons/seller/cart_base_coupon.blade.php`
- `resources/views/partials/coupons/seller/product_base_coupon_edit.blade.php`
- `resources/views/partials/coupons/seller/product_base_coupon.blade.php`
- `resources/views/partials/coupons/welcome_base_coupon_edit.blade.php`
- `resources/views/partials/coupons/welcome_base_coupon.blade.php`
- `resources/views/partials/online_payment_options.blade.php`
- `resources/views/partials/product/frequently_bought_selected_product.blade.php`
- `resources/views/partials/product/frequently_brought_selected_product.blade.php`
- `resources/views/partials/product/multiPick_products.blade.php`
- `resources/views/partials/product/product_search.blade.php`
- `resources/views/partials/product/product_temp_data.blade.php`
- `resources/views/partials/product/products_search.blade.php`

### `paytm` (6)

- `resources/views/paytm/index.blade.php`
- `resources/views/paytm/payment_method/khalti.blade.php`
- `resources/views/paytm/payment_method/myfatoorah.blade.php`
- `resources/views/paytm/payment_method/paytm.blade.php`
- `resources/views/paytm/payment_method/phonepe.blade.php`
- `resources/views/paytm/payment_method/toyyibpay.blade.php`

### `preorder` (95)

- `resources/views/preorder/backend/commission_history/index.blade.php`
- `resources/views/preorder/backend/conversations/index.blade.php`
- `resources/views/preorder/backend/conversations/show.blade.php`
- `resources/views/preorder/backend/dashboard/index.blade.php`
- `resources/views/preorder/backend/dashboard/preorder_by_products_section.blade.php`
- `resources/views/preorder/backend/faqs/edit.blade.php`
- `resources/views/preorder/backend/faqs/index.blade.php`
- `resources/views/preorder/backend/invoices/invoice.blade.php`
- `resources/views/preorder/backend/notification_types/edit.blade.php`
- `resources/views/preorder/backend/notification_types/index.blade.php`
- `resources/views/preorder/backend/orders/index.blade.php`
- `resources/views/preorder/backend/orders/show.blade.php`
- `resources/views/preorder/backend/product_query/index.blade.php`
- `resources/views/preorder/backend/product_query/show.blade.php`
- `resources/views/preorder/backend/product_reviews/detail_reviews.blade.php`
- `resources/views/preorder/backend/product_reviews/index.blade.php`
- `resources/views/preorder/backend/products/create.blade.php`
- `resources/views/preorder/backend/products/edit.blade.php`
- `resources/views/preorder/backend/products/index.blade.php`
- `resources/views/preorder/backend/settings/index.blade.php`
- `resources/views/preorder/common/messages.blade.php`
- `resources/views/preorder/common/models/pre_order_product_select_modal.blade.php`
- `resources/views/preorder/common/models/preorder_cormation.blade.php`
- `resources/views/preorder/common/models/product_conversation_modal.blade.php`
- `resources/views/preorder/common/models/product_review_modal.blade.php`
- `resources/views/preorder/common/models/seller_preorder_cormation.blade.php`
- `resources/views/preorder/common/order/order_summary.blade.php`
- `resources/views/preorder/common/pre_order_product_search.blade.php`
- `resources/views/preorder/common/pre_order_selected_product.blade.php`
- `resources/views/preorder/frontend/all_preproducts.blade.php`
- `resources/views/preorder/frontend/all_preproducts1.blade.php`
- `resources/views/preorder/frontend/conversations/index.blade.php`
- `resources/views/preorder/frontend/conversations/show.blade.php`
- `resources/views/preorder/frontend/home_page/newest_preorder.blade.php`
- `resources/views/preorder/frontend/home_page/thecore/newest_preorder.blade.php`
- `resources/views/preorder/frontend/how_to_preorder.blade.php`
- `resources/views/preorder/frontend/order/index.blade.php`
- `resources/views/preorder/frontend/order/left/delivery_info.blade.php`
- `resources/views/preorder/frontend/order/left/shipping_info.blade.php`
- `resources/views/preorder/frontend/order/partials/delivery_info_details.blade.php`
- `resources/views/preorder/frontend/order/partials/delivery_info.blade.php`
- `resources/views/preorder/frontend/order/product_order_page.blade.php`
- `resources/views/preorder/frontend/order/purchase_history.blade.php`
- `resources/views/preorder/frontend/order/right/order_summary.blade.php`
- `resources/views/preorder/frontend/order/right/payment_summary.blade.php`
- `resources/views/preorder/frontend/order/right/preorder_status.blade.php`
- `resources/views/preorder/frontend/order/show.blade.php`
- `resources/views/preorder/frontend/place_preorder.blade.php`
- `resources/views/preorder/frontend/product_box.blade.php`
- `resources/views/preorder/frontend/product_box2.blade.php`
- `resources/views/preorder/frontend/product_box3.blade.php`
- `resources/views/preorder/frontend/product_box4.blade.php`
- `resources/views/preorder/frontend/product_details.blade.php`
- `resources/views/preorder/frontend/product_details/customization.blade.php`
- `resources/views/preorder/frontend/product_details/description.blade.php`
- `resources/views/preorder/frontend/product_details/details.blade.php`
- `resources/views/preorder/frontend/product_details/frequently_bought_products.blade.php`
- `resources/views/preorder/frontend/product_details/frequently_brought_products.blade.php`
- `resources/views/preorder/frontend/product_details/image_gallery.blade.php`
- `resources/views/preorder/frontend/product_details/lead_time.blade.php`
- `resources/views/preorder/frontend/product_details/preorder_products.blade.php`
- `resources/views/preorder/frontend/product_details/product_queries.blade.php`
- `resources/views/preorder/frontend/product_details/product_query_pagination.blade.php`
- `resources/views/preorder/frontend/product_details/product_review_pagination.blade.php`
- `resources/views/preorder/frontend/product_details/product_reviews.blade.php`
- `resources/views/preorder/frontend/product_details/related_products.blade.php`
- `resources/views/preorder/frontend/product_details/right/brand.blade.php`
- `resources/views/preorder/frontend/product_details/right/cod.blade.php`
- `resources/views/preorder/frontend/product_details/right/coupon.blade.php`
- `resources/views/preorder/frontend/product_details/right/faq.blade.php`
- `resources/views/preorder/frontend/product_details/right/icon_section.blade.php`
- `resources/views/preorder/frontend/product_details/right/price_section.blade.php`
- `resources/views/preorder/frontend/product_details/right/refund.blade.php`
- `resources/views/preorder/frontend/product_details/right/review.blade.php`
- `resources/views/preorder/frontend/product_details/right/shipping.blade.php`
- `resources/views/preorder/frontend/product_details/right/shop.blade.php`
- `resources/views/preorder/frontend/product_details/sample.blade.php`
- `resources/views/preorder/frontend/product_details/seller_info.blade.php`
- `resources/views/preorder/frontend/product_details/top_selling_products.blade.php`
- `resources/views/preorder/frontend/product_details/top_selling.blade.php`
- `resources/views/preorder/frontend/product_listing.blade.php`
- `resources/views/preorder/seller/commission_history/index.blade.php`
- `resources/views/preorder/seller/conversations/index.blade.php`
- `resources/views/preorder/seller/conversations/show.blade.php`
- `resources/views/preorder/seller/dashboard/index.blade.php`
- `resources/views/preorder/seller/orders/index.blade.php`
- `resources/views/preorder/seller/orders/show.blade.php`
- `resources/views/preorder/seller/product_query/index.blade.php`
- `resources/views/preorder/seller/product_query/show.blade.php`
- `resources/views/preorder/seller/product_review/index.blade.php`
- `resources/views/preorder/seller/product_review/review_details.blade.php`
- `resources/views/preorder/seller/products/create.blade.php`
- `resources/views/preorder/seller/products/edit.blade.php`
- `resources/views/preorder/seller/products/index.blade.php`
- `resources/views/preorder/seller/settings/index.blade.php`

### `refund_request` (31)

- `resources/views/refund_request/config.blade.php`
- `resources/views/refund_request/dispute_index.blade.php`
- `resources/views/refund_request/dispute_table.blade.php`
- `resources/views/refund_request/frontend/configuration.blade.php`
- `resources/views/refund_request/frontend/recieved_refund_request/category_wise_refund_table.blade.php`
- `resources/views/refund_request/frontend/recieved_refund_request/category_wise_refund.blade.php`
- `resources/views/refund_request/frontend/recieved_refund_request/index.blade.php`
- `resources/views/refund_request/frontend/recieved_refund_request/table.blade.php`
- `resources/views/refund_request/frontend/refund_request/create.blade.php`
- `resources/views/refund_request/frontend/refund_request/dispute_create.blade.php`
- `resources/views/refund_request/frontend/refund_request/index.blade.php`
- `resources/views/refund_request/frontend/refund_request/modal.blade.php`
- `resources/views/refund_request/frontend/refund_request/reason.blade.php`
- `resources/views/refund_request/frontend/refund_request/receipt.blade.php`
- `resources/views/refund_request/index.blade.php`
- `resources/views/refund_request/modal.blade.php`
- `resources/views/refund_request/offline/create.blade.php`
- `resources/views/refund_request/offline/edit.blade.php`
- `resources/views/refund_request/offline/index.blade.php`
- `resources/views/refund_request/offline/table.blade.php`
- `resources/views/refund_request/paid_refund.blade.php`
- `resources/views/refund_request/payment_info_modal.blade.php`
- `resources/views/refund_request/reason.blade.php`
- `resources/views/refund_request/reason/create.blade.php`
- `resources/views/refund_request/reason/edit.blade.php`
- `resources/views/refund_request/reason/index.blade.php`
- `resources/views/refund_request/reason/table.blade.php`
- `resources/views/refund_request/reject_refund_modal.blade.php`
- `resources/views/refund_request/rejected_refund.blade.php`
- `resources/views/refund_request/table.blade.php`
- `resources/views/refund_request/view.blade.php`

### `seller` (78)

- `resources/views/seller/categoryWise_commission.blade.php`
- `resources/views/seller/chats/all_chat_modal.blade.php`
- `resources/views/seller/chats/notices.blade.php`
- `resources/views/seller/chats/partials/_activity_item.blade.php`
- `resources/views/seller/chats/plus.blade.php`
- `resources/views/seller/chats/promotions.blade.php`
- `resources/views/seller/chats/requests.blade.php`
- `resources/views/seller/chats/single_chat.blade.php`
- `resources/views/seller/commission_history/index.blade.php`
- `resources/views/seller/conversations/index.blade.php`
- `resources/views/seller/conversations/show.blade.php`
- `resources/views/seller/coupons/create.blade.php`
- `resources/views/seller/coupons/edit.blade.php`
- `resources/views/seller/coupons/index.blade.php`
- `resources/views/seller/dashboard.blade.php`
- `resources/views/seller/inc/seller_nav.blade.php`
- `resources/views/seller/inc/seller_sidenav.blade.php`
- `resources/views/seller/layouts/app.blade.php`
- `resources/views/seller/money_withdraw_requests/index.blade.php`
- `resources/views/seller/note/ajax_add_note_modal.blade.php`
- `resources/views/seller/note/create.blade.php`
- `resources/views/seller/note/edit.blade.php`
- `resources/views/seller/note/index.blade.php`
- `resources/views/seller/note/partials/carousel.blade.php`
- `resources/views/seller/notification/index.blade.php`
- `resources/views/seller/orders/index.blade.php`
- `resources/views/seller/orders/orders_table.blade.php`
- `resources/views/seller/orders/show.blade.php`
- `resources/views/seller/payment_history.blade.php`
- `resources/views/seller/pos/guest_shipping_address.blade.php`
- `resources/views/seller/pos/index.blade.php`
- `resources/views/seller/pos/pos_activation.blade.php`
- `resources/views/seller/pos/products.blade.php`
- `resources/views/seller/pos/shipping_address.blade.php`
- `resources/views/seller/product_query/index.blade.php`
- `resources/views/seller/product_query/show.blade.php`
- `resources/views/seller/product_review/index.blade.php`
- `resources/views/seller/product_review/review_details.blade.php`
- `resources/views/seller/product/category_wise_discount/set_discount.blade.php`
- `resources/views/seller/product/custom_label/custom_label_create.blade.php`
- `resources/views/seller/product/custom_label/custom_label_edit.blade.php`
- `resources/views/seller/product/custom_label/custom_label_list.blade.php`
- `resources/views/seller/product/custom_label/custom_label_product_list.blade.php`
- `resources/views/seller/product/custom_label/products_edit.blade.php`
- `resources/views/seller/product/custom_label/products.blade.php`
- `resources/views/seller/product/custom_label/table.blade.php`
- `resources/views/seller/product/digitalproducts/create.blade.php`
- `resources/views/seller/product/digitalproducts/edit.blade.php`
- `resources/views/seller/product/digitalproducts/index.blade.php`
- `resources/views/seller/product/product_bulk_upload/index.blade.php`
- `resources/views/seller/product/products/create.blade.php`
- `resources/views/seller/product/products/edit.blade.php`
- `resources/views/seller/product/products/index.blade.php`
- `resources/views/seller/product/products/products_table.blade.php`
- `resources/views/seller/product/sizeCharts/create.blade.php`
- `resources/views/seller/product/sizeCharts/edit.blade.php`
- `resources/views/seller/product/sizeCharts/index.blade.php`
- `resources/views/seller/product/sizeCharts/product_select_right_canvas.blade.php`
- `resources/views/seller/product/sizeCharts/products_search.blade.php`
- `resources/views/seller/product/sizeCharts/show.blade.php`
- `resources/views/seller/product/sizeCharts/size_combination_edit.blade.php`
- `resources/views/seller/product/sizeCharts/size_combination.blade.php`
- `resources/views/seller/product/sizeCharts/table.blade.php`
- `resources/views/seller/profile/address_edit_modal.blade.php`
- `resources/views/seller/profile/index.blade.php`
- `resources/views/seller/promotion_and_offers/filter.blade.php`
- `resources/views/seller/promotion_and_offers/flash_sale_right_canvas.blade.php`
- `resources/views/seller/promotion_and_offers/index.blade.php`
- `resources/views/seller/promotion_and_offers/product_select_right_canvas.blade.php`
- `resources/views/seller/promotion_and_offers/products_search.blade.php`
- `resources/views/seller/shop_design.blade.php`
- `resources/views/seller/shop.blade.php`
- `resources/views/seller/support_ticket/index.blade.php`
- `resources/views/seller/support_ticket/show.blade.php`
- `resources/views/seller/uploads/create.blade.php`
- `resources/views/seller/uploads/index.blade.php`
- `resources/views/seller/uploads/info.blade.php`
- `resources/views/seller/verify_form.blade.php`

### `seller_packages` (5)

- `resources/views/seller_packages/create.blade.php`
- `resources/views/seller_packages/edit.blade.php`
- `resources/views/seller_packages/index.blade.php`
- `resources/views/seller_packages/seller/packages_payment_list.blade.php`
- `resources/views/seller_packages/seller/seller_packages_list.blade.php`

### `update` (4)

- `resources/views/update/common.blade.php`
- `resources/views/update/done.blade.php`
- `resources/views/update/step0.blade.php`
- `resources/views/update/step1.blade.php`

### `uploader` (1)

- `resources/views/uploader/aiz-uploader.blade.php`

### `wholesale` (6)

- `resources/views/wholesale/frontend/seller_products/create.blade.php`
- `resources/views/wholesale/frontend/seller_products/edit.blade.php`
- `resources/views/wholesale/frontend/seller_products/index.blade.php`
- `resources/views/wholesale/products/create.blade.php`
- `resources/views/wholesale/products/edit.blade.php`
- `resources/views/wholesale/products/index.blade.php`


