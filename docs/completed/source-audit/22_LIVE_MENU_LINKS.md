# Live sidebar links and menu actions

Checked: 2026-12-24 against the matching deployed source. This extracts translated labels from `<a>` elements and their literal `href` expressions. It is more specific than the label checklist in [16_ADMIN_MENU_INVENTORY.md](./16_ADMIN_MENU_INVENTORY.md), but still static: `@can`, addon/setting conditions, nested prefixes and JavaScript actions require source/UI review. Duplicate labels are kept when they have different source locations.

A `javascript:void(0)` destination is a group heading or script-controlled action, not a standalone route. Internal `route(...)` names below are Laravel names, not proposed v2 URLs.

## Admin (267 translated links)

Source: `../../install/resources/views/backend/inc/admin_sidenav.blade.php`

| Line | Label | Source `href` expression |
| ---: | --- | --- |
| 43 | `Dashboard` | `{{route('admin.dashboard')}}` |
| 67 | `Product Management` | `#` |
| 88 | `Product Home` | `{{route('products.dashboard')}}` |
| 96 | `Products` | `javascript:void(0);` |
| 104 | `All Products` | `{{route('products.all')}}` |
| 113 | `In House Products` | `{{route('products.admin')}}` |
| 123 | `Seller Product` | `{{ route('products.seller', 'all') }}` |
| 132 | `Add New product` | `{{route('products.create')}}` |
| 140 | `Add New Digital Product` | `{{ route('digitalproducts.create') }}` |
| 152 | `Product Setup` | `javascript:void(0);` |
| 160 | `Category` | `javascript:void(0);` |
| 168 | `Category` | `{{route('categories.index')}}` |
| 177 | `Bulk Import/Export` | `{{ route('category_bulk_upload.index') }}` |
| 188 | `Brand` | `javascript:void(0);` |
| 196 | `All Brands` | `{{ route('brands.index') }}` |
| 205 | `Bulk Import/Export` | `{{ route('brand_bulk_upload.index') }}` |
| 216 | `Colors` | `{{route('colors')}}` |
| 225 | `Attribute` | `{{route('attributes.index')}}` |
| 234 | `Unit` | `{{route('unit.index')}}` |
| 243 | `Size Guide` | `javascript:void(0);` |
| 251 | `Size Chart` | `{{ route('size-charts.index') }}` |
| 260 | `Measurement Points` | `{{ route('measurement-points.index') }}` |
| 271 | `Warranty` | `{{route('warranties.index')}}` |
| 280 | `Notes` | `javascript:void(0);` |
| 288 | `Note List` | `{{route('note.index')}}` |
| 302 | `Product Operation` | `javascript:void(0);` |
| 310 | `Product Reviews` | `{{route('reviews.index')}}` |
| 319 | `Smart Bar` | `{{route('smart.bar')}}` |
| 328 | `Custom Label` | `{{route('custom_label.index')}}` |
| 337 | `Bulk Import` | `{{ route('product_bulk_upload.index') }}` |
| 345 | `Bulk Export` | `{{route('product_bulk_export.index')}}` |
| 360 | `Auction Products` | `#` |
| 384 | `Add New auction product` | `{{route('auction_product_create.admin')}}` |
| 392 | `All Auction Products` | `{{route('auction.all_products')}}` |
| 401 | `Inhouse Auction Products` | `{{route('auction.inhouse_products')}}` |
| 410 | `Seller Auction Products` | `{{route('auction.seller_products')}}` |
| 419 | `Auction Products Orders` | `{{route('auction_products_orders')}}` |
| 434 | `Wholesale Products` | `#` |
| 457 | `Add New Wholesale Product` | `{{route('wholesale_product_create.admin')}}` |
| 465 | `All Wholesale Products` | `{{route('wholesale_products.all')}}` |
| 474 | `In House Wholesale Products` | `{{route('wholesale_products.in_house')}}` |
| 484 | `Seller Wholesale Products` | `{{route('wholesale_products.seller')}}` |
| 506 | `Sales` | `#` |
| 526 | `All Orders` | `{{ route('all_orders.index') }}` |
| 535 | `Inhouse orders` | `{{ route('inhouse_orders.index') }}` |
| 545 | `Seller Orders` | `{{ route('seller_orders.index') }}` |
| 555 | `Pick-up Point Orders` | `{{ route('pick_up_point.index') }}` |
| 564 | `Unpaid Orders` | `{{ route('unpaid_orders.index') }}` |
| 577 | `POS System` | `#` |
| 610 | `POS Manager` | `{{route('poin-of-sales.index')}}` |
| 619 | `POS Configuration` | `{{route('poin-of-sales.activation')}}` |
| 627 | `POS Orders` | `{{route('pos.orders')}}` |
| 635 | `POS Products` | `{{route('admin.pos.products')}}` |
| 648 | `Refunds` | `#` |
| 672 | `Refund Requests` | `{{route('refund_requests_all')}}` |
| 681 | `Dispute Refund Requests` | `{{route('dispute_refund_requests_all')}}` |
| 691 | `Refund Configuration` | `{{route('refund_time_config')}}` |
| 699 | `Refund Reasons` | `{{route('refund_reason_index')}}` |
| 709 | `Category Based Refund` | `{{route('categories_wise_product_refund')}}` |
| 723 | `Preorder` | `#` |
| 739 | `Preorder Home` | `{{route('preorder.dashboard')}}` |
| 747 | `Add New Preorder products` | `{{route('preorder-product.create')}}` |
| 755 | `Preorder Products` | `{{route('preorder-product.index')}}` |
| 764 | `Orders (Preorder)` | `javascript:void(0);` |
| 805 | `All Orders` | `{{ route('all_preorder.list') }}` |
| 816 | `Inhouse Orders` | `{{ route('inhouse_preorder.list') }}` |
| 826 | `Seller Orders` | `{{ route('seller_preorder.list') }}` |
| 836 | `Delayed Prepayment` | `{{ route('delayed_prepayment_preorders.list') }}` |
| 847 | `Delayed Final Orders` | `{{ route('delayed_final_orders.list') }}` |
| 860 | `Preorder Commission History` | `{{ route('preorder-commission-history') }}` |
| 868 | `Preorder Settings` | `{{ route('preorder-settings') }}` |
| 881 | `Preorder Product Conversation` | `{{ route('preorder-conversations.admin_index') }}` |
| 895 | `Preorder Product Queries` | `{{ route('preorder.product_query.index') }}` |
| 905 | `Preorder Product Reviews` | `{{ route('preorder.product_reviews.index') }}` |
| 914 | `FAQs` | `{{ route('faqs.index') }}` |
| 923 | `Preorder Notification Types` | `{{ route('preorder-notification-types.index') }}` |
| 944 | `Customers` | `#` |
| 959 | `Customer list` | `{{ route('customers.index') }}` |
| 969 | `Unverified Customers` | `{{ route('customers.unverified.index') }}` |
| 980 | `Classified Products` | `{{route('classified_products')}}` |
| 988 | `Classified Packages` | `{{ route('customer_packages.index') }}` |
| 1003 | `Sellers` | `#` |
| 1021 | `All Seller` | `{{ route('sellers.index') }}` |
| 1031 | `Applied Seller` | `{{ route('sellers.registration_pending') }}` |
| 1040 | `Seller Rating & Followers` | `{{ route('sellers.rating_followers') }}` |
| 1048 | `Payouts` | `{{ route('sellers.payment_histories') }}` |
| 1056 | `Payout Requests` | `{{ route('withdraw_requests_all') }}` |
| 1064 | `Seller Commission` | `{{ route('business_settings.vendor_commission') }}` |
| 1072 | `Seller Based Commission` | `{{ route('seller_based_commission') }}` |
| 1080 | `Category Based Commission` | `{{route('categories_wise_commission')}}` |
| 1089 | `Seller Packages` | `{{ route('seller_packages.index') }}` |
| 1107 | `Seller Verification Form` | `{{ route('seller_verification_form.index') }}` |
| 1121 | `Delivery Boy` | `#` |
| 1148 | `All Delivery Boy` | `{{route('delivery-boys.index')}}` |
| 1156 | `Add Delivery Boy` | `{{route('delivery-boys.create')}}` |
| 1164 | `Payment Histories` | `{{route('delivery-boys-payment-histories')}}` |
| 1172 | `Collected Histories` | `{{route('delivery-boys-collection-histories')}}` |
| 1180 | `Cancel Request` | `{{route('delivery-boy.cancel-request')}}` |
| 1188 | `Configuration` | `{{route('delivery-boy-configuration')}}` |
| 1208 | `Promotion & Offers` | `#` |
| 1223 | `Promotion & Offers Home` | `{{ route('promotion_and_offers_dashboard') }}` |
| 1231 | `Promotional Product` | `{{ route('promotional_products.index') }}` |
| 1239 | `Seller Promotional Product` | `{{ route('seller_promotional_products.index') }}` |
| 1247 | `Flash Sales` | `{{ route('flash_deals.index') }}` |
| 1264 | `Category Based Discount` | `{{route('categories_wise_product_discount')}}` |
| 1272 | `Coupon` | `{{route('coupon.index')}}` |
| 1285 | `Marketing` | `#` |
| 1309 | `Marketing Home` | `{{route('marketing_dashboard')}}` |
| 1317 | `Dynamic Pop-up` | `{{route('dynamic-popups.index')}}` |
| 1326 | `Custom Alert` | `{{route('custom-alerts.index')}}` |
| 1335 | `Custom Sell Alert` | `{{route('custom-sale-alerts.index')}}` |
| 1344 | `Email Templates` | `{{route('all_email_templates.index')}}` |
| 1353 | `Blog System` | `javascript:void(0);` |
| 1361 | `All Blog Posts` | `{{ route('blog.index') }}` |
| 1370 | `Categories` | `{{ route('blog-category.index') }}` |
| 1382 | `Newsletters` | `{{route('newsletters.index')}}` |
| 1390 | `Notification` | `javascript:void(0);` |
| 1398 | `Notification Types` | `{{ route('notification-type.index') }}` |
| 1407 | `Custom Notification` | `{{ route('custom_notification') }}` |
| 1415 | `Custom Notification History` | `{{ route('custom_notification.history') }}` |
| 1423 | `Settings` | `{{ route('notification.settings') }}` |
| 1434 | `Bulk SMS` | `{{route('sms.index')}}` |
| 1450 | `Subscribers` | `{{ route('subscribers.index') }}` |
| 1458 | `Custom Visitors` | `{{route('custom_product_visitors')}}` |
| 1471 | `Marketing Analytics` | `#` |
| 1486 | `Marketing Analytics Home` | `{{ route('marketing_analytics_dashboard') }}` |
| 1494 | `Google Analytics (GA4)` | `{{ route('google-analytics-config') }}` |
| 1501 | `Google Analytics Reports` | `{{ route('google-analytics-test.result') }}` |
| 1508 | `Google TAG Manager` | `{{ route('google-tag-manager-config') }}` |
| 1516 | `Meta Pixel` | `{{ route('pixel_analytics.index') }}` |
| 1522 | `Meta Conversion API` | `{{ route('pixel_conversation_api.index') }}` |
| 1531 | `Google Marchant Center` | `javascript:void(0);` |
| 1537 | `Configuration` | `{{ route('google_merchant_center.configuration') }}` |
| 1542 | `Generate Feed` | `{{ route('google_merchant_center.feed') }}` |
| 1552 | `Facebook Catalogue` | `javascript:void(0);` |
| 1558 | `Configuration` | `{{ route('facebook_catalogue.configuration') }}` |
| 1563 | `Generate Feed` | `{{ route('facebook_catalogue.feed') }}` |
| 1573 | `Custom Script` | `{{ route('custom_script') }}` |
| 1581 | `Sitemap Generator` | `{{ route('sitemap_generator') }}` |
| 1589 | `Global SEO` | `{{ route('global_seo') }}` |
| 1602 | `Affiliate System` | `#` |
| 1644 | `Affiliate Registration Form` | `{{route('affiliate.configs')}}` |
| 1652 | `Affiliate Configurations` | `{{route('affiliate.index')}}` |
| 1660 | `Affiliate Users` | `{{route('affiliate.users')}}` |
| 1669 | `Referral Users` | `{{route('refferals.users')}}` |
| 1677 | `Affiliate Withdraw Requests` | `{{route('affiliate.withdraw_requests')}}` |
| 1685 | `Affiliate Logs` | `{{route('affiliate.logs.admin')}}` |
| 1699 | `Club Point System` | `#` |
| 1732 | `Club Point Configurations` | `{{ route('club_points.configs') }}` |
| 1740 | `Set Product Point` | `{{route('set_product_points')}}` |
| 1749 | `User Points` | `{{route('club_points.index')}}` |
| 1770 | `Report Center` | `#` |
| 1793 | `Earning Report` | `{{ route('earning_payout_report.index') }}` |
| 1801 | `In House Product Sale` | `{{ route('in_house_sale_report.index') }}` |
| 1810 | `Seller Products Sale` | `{{ route('seller_sale_report.index') }}` |
| 1819 | `Products Stock` | `{{ route('stock_report.index') }}` |
| 1828 | `Products wishlist` | `{{ route('wish_report.index') }}` |
| 1837 | `User Searches` | `{{ route('user_search_report.index') }}` |
| 1846 | `Commission History` | `{{ route('commission-log.index') }}` |
| 1854 | `Wallet Recharge History` | `{{ route('wallet-history.index') }}` |
| 1873 | `Design Studio` | `#` |
| 1895 | `Design Studio Home` | `{{ route('website.dashboard') }}` |
| 1903 | `Select Homepage` | `{{ route('website.select-homepage') }}` |
| 1912 | `Homepage Settings` | `<no literal href>` |
| 1921 | `Font Family` | `{{ route('website.select-font-family') }}` |
| 1930 | `Authentication Layout & Settings` | `{{ route('website.authentication-layout-settings') }}` |
| 1939 | `Select Header` | `{{ route('website.select-header') }}` |
| 1948 | `Header Settings` | `{{ route('website.header') }}` |
| 1957 | `Top Bar` | `#` |
| 1966 | `Top Bar List` | `{{route('top_banner.index')}}` |
| 1975 | `Top Bar Settings` | `{{route('top_banner.setting')}}` |
| 1987 | `All Category Layout` | `{{ route('select_all_category_layout') }}` |
| 1996 | `Product Details` | `{{ route('product_details_section') }}` |
| 2005 | `Select Footer` | `{{ route('website.select-footer') }}` |
| 2014 | `Footer Settings` | `<no literal href>` |
| 2023 | `Pages` | `{{ route('website.pages') }}` |
| 2032 | `System Setup` | `{{ route('website.system_setup') }}` |
| 2040 | `Appearance` | `{{ route('website.appearance') }}` |
| 2049 | `Logo & Favicon` | `{{ route('website.logo_and_favicon') }}` |
| 2057 | `Banners & Sliders` | `{{ route('website.banners_and_sliders') }}` |
| 2065 | `Element` | `javascript:void(0);` |
| 2071 | `All Elements` | `{{ route('elements.index') }}` |
| 2084 | `AI Studio` | `#` |
| 2110 | `Add/Edit Product With AI` | `{{ route('ai-add_edit_products') }}` |
| 2116 | `Prompt Templates` | `{{ route('ai-prompt-templates-config') }}` |
| 2122 | `Token Usage` | `{{ route('ai-token-usege') }}` |
| 2128 | `AI Configuration` | `{{ route('ai-config') }}` |
| 2140 | `Uploaded Files` | `{{ route('uploaded-files.index') }}` |
| 2166 | `Support & Communication` | `#` |
| 2194 | `Ticket` | `{{ route('support_ticket.admin_index') }}` |
| 2208 | `Product Conversations` | `{{ route('conversations.admin_index') }}` |
| 2221 | `Product Queries` | `{{ route('product_query.index') }}` |
| 2231 | `Seller Requests` | `{{ route('seller_requests.index') }}` |
| 2240 | `Contacts` | `{{ route('contacts') }}` |
| 2260 | `Payment Gateways` | `javascript:void(0);` |
| 2288 | `Payment Methods` | `{{ route('payment_method.index')}}` |
| 2296 | `Cybersource Payment Gateway` | `{{route('cybersource_configuration')}}` |
| 2312 | `Asian Payment Gateway` | `{{route('paytm.index')}}` |
| 2329 | `African Payment Gateway` | `{{route('african_credentials.index')}}` |
| 2347 | `Offline Payment System` | `#` |
| 2363 | `Manual Payment Methods` | `{{ route('manual_payment_methods.index') }}` |
| 2372 | `Offline Payment Orders` | `{{ route('offline_payment_orders.index') }}` |
| 2380 | `Offline Wallet Recharge` | `{{ route('offline_wallet_recharge_request.index') }}` |
| 2390 | `Offline Customer Package Payments` | `{{ route('offline_customer_package_payment_request.index') }}` |
| 2400 | `Offline Seller Package Payments` | `{{ route('offline_seller_package_payment_request.index') }}` |
| 2409 | `Offline Payout Methods` | `{{ route('payout_method_for_customer_index') }}` |
| 2423 | `Knet Payment Gateway` | `{{ route('knet.configuration')}}` |
| 2433 | `Uddoktapay` | `{{ route('uddoktapay.configuration')}}` |
| 2447 | `OTP System` | `#` |
| 2470 | `OTP System Settings` | `{{ route('otp.login_configuration') }}` |
| 2476 | `OTP Configurations` | `{{ route('otp.configconfiguration') }}` |
| 2484 | `SMS Templates` | `{{route('sms-templates.index')}}` |
| 2498 | `GST System` | `#` |
| 2521 | `Unverified Sellers` | `{{ route('gst.unverified.sellers') }}` |
| 2528 | `HSN Assign` | `{{ route('products.hsn-gst.assigns') }}` |
| 2535 | `Wholesale Products` | `{{ route('products.wholesale-hsn-gst.assigns') }}` |
| 2543 | `Preorder Products` | `{{ route('products.preorder-hsn-gst.assigns') }}` |
| 2551 | `Auction Products` | `{{ route('products.auction-hsn-gst.assigns') }}` |
| 2566 | `Shipping System` | `#` |
| 2590 | `Shiprocket` | `{{ route('shiprocket_configuration') }}` |
| 2603 | `Steadfast` | `{{ route('steadfast_configuration') }}` |
| 2616 | `Pathao` | `{{ route('pathao_configuration') }}` |
| 2628 | `Redx` | `javascript:void(0);` |
| 2636 | `Redx Configuration` | `{{ route('redx_configuration') }}` |
| 2647 | `Redx Pickup Store` | `{{ route('redx_pickup.index') }}` |
| 2671 | `Setup & Configurations` | `#` |
| 2686 | `Business Settings` | `{{route('business_settings.index')}}` |
| 2695 | `Features activation` | `{{route('activation.index')}}` |
| 2703 | `Languages` | `{{route('languages.index')}}` |
| 2712 | `Currency` | `{{route('currency.index')}}` |
| 2720 | `SMTP Settings` | `{{ route('smtp_settings.index') }}` |
| 2728 | `File System & Cache Configuration` | `{{ route('file_system.index') }}` |
| 2736 | `Social media Logins` | `{{ route('social_login.index') }}` |
| 2743 | `Facebook` | `javascript:void(0);` |
| 2750 | `WhatsApp Chat` | `{{ route('whatsapp_chat.index') }}` |
| 2757 | `Facebook Comment` | `{{ route('facebook-comment') }}` |
| 2767 | `Google` | `javascript:void(0);` |
| 2775 | `Google reCAPTCHA` | `{{ route('google_recaptcha.index') }}` |
| 2782 | `Google Map` | `{{ route('google-map.index') }}` |
| 2789 | `Google Firebase` | `{{ route('google-firebase.index') }}` |
| 2799 | `Shipping` | `javascript:void(0);` |
| 2806 | `Select Shipping Method` | `{{route('shipping_configuration.shipping_method')}}` |
| 2814 | `Shipping Configuration` | `{{route('shipping_configuration.index')}}` |
| 2822 | `Shipping Countries` | `{{route('countries.index')}}` |
| 2830 | `Shipping States` | `{{route('states.index')}}` |
| 2838 | `Shipping Cities` | `{{route('cities.index')}}` |
| 2846 | `Shipping Areas` | `{{route('areas.index')}}` |
| 2854 | `Shipping Zones` | `{{route('zones.index')}}` |
| 2862 | `Shipping Carrier` | `{{route('carriers.index')}}` |
| 2871 | `Pickup Addresses` | `{{ route('pickup_address.index') }}` |
| 2879 | `Shipping Box Size Configuration` | `{{route('shipping_box_size.index')}}` |
| 2896 | `Staffs` | `#` |
| 2923 | `All staffs` | `{{ route('staffs.index') }}` |
| 2931 | `Staff permissions` | `{{route('roles.index')}}` |
| 2943 | `System` | `#` |
| 2992 | `Update` | `{{ route('system_update') }}` |
| 2999 | `Server status` | `{{route('system_server')}}` |
| 3010 | `Addon Manager` | `{{route('addons.index')}}` |
| 3027 | `Landing Page Setup` | `#` |
| 3041 | `Header Nav` | `{{ route('website.portfolioheader') }}` |
| 3046 | `Landing Page` | `<no literal href>` |
| 3053 | `Footer Settings` | `<no literal href>` |
| 3064 | `Customization` | `#` |
| 3076 | `Courier Management` | `{{ route('customization.couriers.index') }}` |
| 3081 | `Settings` | `{{ route('customization.settings') }}` |
| 3086 | `Kazi Platform API` | `{{ route('customization.kazi_api') }}` |
| 3091 | `Sourcing Orders` | `{{ route('customization.sourcing_orders.index') }}` |

## Seller (67 translated links)

Source: `../../install/resources/views/seller/inc/seller_sidenav.blade.php`

| Line | Label | Source `href` expression |
| ---: | --- | --- |
| 45 | `Dashboard` | `{{ route('seller.dashboard') }}` |
| 64 | `Product Management` | `#` |
| 85 | `Products` | `javascript:void(0);` |
| 93 | `All Products` | `{{ route('seller.products') }}` |
| 100 | `Add New Product` | `{{ route('seller.products.create') }}` |
| 107 | `Add New Digital Product` | `{{ route('seller.digitalproducts.create') }}` |
| 120 | `Product Setup` | `javascript:void(0);` |
| 128 | `Notes` | `#` |
| 137 | `Add New Note` | `{{route('seller.note.create')}}` |
| 144 | `Note List` | `{{route('seller.note.index')}}` |
| 153 | `Size Chart` | `{{ route('seller.size-charts.index') }}` |
| 165 | `Product Operation` | `javascript:void(0);` |
| 173 | `Product Bulk Upload` | `{{ route('seller.product_bulk_upload.index') }}` |
| 180 | `Product Reviews` | `{{ route('seller.product-reviews') }}` |
| 187 | `Custom Label` | `{{route('seller.custom_label.index')}}` |
| 199 | `Auction Products` | `#` |
| 219 | `Add New Auction Product` | `{{ route('auction_product_create.seller') }}` |
| 225 | `All Auction Products` | `{{ route('auction_products.seller.index') }}` |
| 232 | `Auction Product Orders` | `{{ route('auction_products_orders.seller') }}` |
| 243 | `Wholesale Products` | `#` |
| 261 | `Add New Wholesale Product` | `{{ route('wholesale_product_create.seller') }}` |
| 267 | `All Wholesale Products` | `{{ route('seller.wholesale_products_list') }}` |
| 281 | `Sales` | `#` |
| 303 | `Orders` | `{{ route('seller.orders.index') }}` |
| 313 | `POS System` | `#` |
| 345 | `POS Manager` | `{{ route('poin-of-sales.seller_index') }}` |
| 352 | `POS Configuration` | `{{ route('pos.configuration') }}` |
| 358 | `POS Orders` | `{{route('seller.pos.orders')}}` |
| 364 | `POS Products` | `{{route('seller.pos.products')}}` |
| 374 | `Refunds` | `javascript:void(0);` |
| 395 | `Received Refund Request` | `{{ route('seller.vendor_refund_request') }}` |
| 402 | `Refund Configuration` | `{{ route('seller.refund_configuration') }}` |
| 413 | `Preorder` | `#` |
| 433 | `Preorder Home` | `{{ route('seller.preorder.dashboard') }}` |
| 439 | `Add New Preorder Product` | `{{ route('seller.preorder-product.create') }}` |
| 445 | `Preorder Products` | `{{ route('seller.preorder-product.index') }}` |
| 452 | `Orders (Preorder)` | `javascript:void(0);` |
| 460 | `All Orders` | `{{ route('seller.all_preorder.list') }}` |
| 467 | `Delayed Prepayment Orders` | `{{ route('seller.delayed_prepayment_preorders.list') }}` |
| 475 | `Delayed Final Orders` | `{{ route('seller.delayed_final_orders.list') }}` |
| 483 | `Preorder Settings` | `{{ route('seller.preorder-settings') }}` |
| 489 | `Preorder Commission History` | `{{ route('seller.preorder-commission-history') }}` |
| 499 | `Product Conversations` | `{{ route('seller.preorder-conversations.index') }}` |
| 512 | `Product Queries` | `{{ route('seller.preorder_product_query.index') }}` |
| 520 | `Product Reviews` | `{{ route('seller.preorder_product_reviews') }}` |
| 534 | `Money Withdraw` | `{{ route('seller.money_withdraw_requests.index') }}` |
| 549 | `Payment History` | `{{ route('seller.payments.index') }}` |
| 564 | `Commission` | `{{ route('seller.commission-history.index') }}` |
| 588 | `Support & Communication` | `#` |
| 619 | `Conversations` | `{{ route('seller.conversations.index') }}` |
| 632 | `Product Queries` | `{{ route('seller.product_query.index') }}` |
| 648 | `Support Ticket` | `{{ route('seller.support_ticket.index') }}` |
| 665 | `Promotion & Offers` | `#` |
| 681 | `Promotional Product` | `{{ route('seller.promotional_products.index') }}` |
| 688 | `Category Wise Discount` | `{{ route('seller.categories_wise_product_discount') }}` |
| 696 | `Coupon` | `{{ route('seller.coupon.index') }}` |
| 711 | `Shop Design` | `{{ route('seller.shop.design') }}` |
| 767 | `Uploaded Files` | `{{ route('seller.uploaded-files.index') }}` |
| 788 | `Shop Settings` | `{{ route('seller.shop.index') }}` |
| 804 | `Package` | `#` |
| 839 | `Packages` | `{{ route('seller.seller_packages_list') }}` |
| 846 | `Purchase Packages` | `{{ route('seller.packages_payment_list') }}` |
| 857 | `GST System` | `#` |
| 885 | `HSN Assign` | `{{ route('seller.products.hsn-gst.assigns') }}` |
| 894 | `Wholesale Products` | `{{ route('seller.products.wholesale-hsn-gst.assigns') }}` |
| 904 | `Preorder Products` | `{{ route('seller.products.preorder-hsn-gst.assigns') }}` |
| 913 | `Auction Products` | `{{ route('seller.products.auction-hsn-gst.assigns') }}` |

## Rider (12 translated links)

Source: `../../install/resources/views/delivery_boys/inc/delivery_boy_sidenav.blade.php`

| Line | Label | Source `href` expression |
| ---: | --- | --- |
| 40 | `Dashboard` | `{{ route('dashboard') }}` |
| 51 | `Assigned Delivery` | `{{ route('assigned-deliveries') }}` |
| 68 | `Picked Up Delivery` | `{{ route('pickup-deliveries') }}` |
| 85 | `On The Way Delivery` | `{{ route('on-the-way-deliveries') }}` |
| 112 | `Pending Delivery` | `{{ route('pending-deliveries') }}` |
| 127 | `Completed Delivery` | `{{ route('completed-deliveries') }}` |
| 143 | `Cancelled Delivery` | `{{ route('cancelled-deliveries') }}` |
| 157 | `Request to Cancel` | `{{ route('cancel-request-list') }}` |
| 173 | `Total Collection` | `{{ route('total-collection') }}` |
| 192 | `Earnings` | `{{ route('total-earnings') }}` |
| 205 | `Manage Profile` | `{{ route('profile') }}` |
| 218 | `Sign Out` | `{{ route('logout') }}` |

## Customer (25 translated links)

Source: `../../install/resources/views/frontend/inc/user_side_nav.blade.php`

| Line | Label | Source `href` expression |
| ---: | --- | --- |
| 47 | `Dashboard` | `{{ route('dashboard') }}` |
| 64 | `New` | `{{ route('purchase_history.index') }}` |
| 88 | `Preorder` | `javascript:void(0);` |
| 97 | `Preorder List` | `{{ route('preorder.order_list') }}` |
| 106 | `Preorder Conversations` | `{{ route('preorder-conversations.customer-index') }}` |
| 121 | `Downloads` | `{{ route('digital_purchase_history.index') }}` |
| 136 | `Refund Requests` | `{{ route('customer_refund_request') }}` |
| 151 | `Wishlist` | `{{ route('wishlists.index') }}` |
| 169 | `Compare` | `{{ route('compare') }}` |
| 185 | `Followed Sellers` | `{{ route('followed_seller') }}` |
| 199 | `Classified Products` | `{{ route('customer_products.index') }}` |
| 223 | `Auction` | `javascript:void(0);` |
| 243 | `Bidded Products` | `{{ route('auction_product_bids.index') }}` |
| 248 | `Purchase History` | `{{ route('auction_product.purchase_history') }}` |
| 263 | `Conversations` | `{{ route('conversations.index') }}` |
| 284 | `My Wallet` | `{{ route('wallet.index') }}` |
| 304 | `Earning Points` | `{{ route('earnng_point_for_user') }}` |
| 322 | `Affiliate` | `javascript:void(0);` |
| 336 | `Affiliate System` | `{{ route('affiliate.user.index') }}` |
| 341 | `Payment History` | `{{ route('affiliate.user.payment_history') }}` |
| 347 | `Withdraw request history` | `{{ route('affiliate.user.withdraw_request_history') }}` |
| 367 | `Support Ticket` | `{{ route('support_ticket.index') }}` |
| 384 | `Manage Profile` | `{{ route('profile') }}` |
| 397 | `Delete My Account` | `javascript:void(0)` |
| 411 | `Sign Out` | `{{ route('logout') }}` |

## Follow-up

For each action that appears in the authenticated live UI, record its resolved URL, permission/module gate, request fields, validation, response state and v2 owner. Group related actions into coherent pages. Use [19_LIVE_ROUTE_DECLARATIONS.md](./19_LIVE_ROUTE_DECLARATIONS.md) to find the source route and [05_ADMIN_PANEL.md](../../plans/05_ADMIN_PANEL.md) for target admin groups.


