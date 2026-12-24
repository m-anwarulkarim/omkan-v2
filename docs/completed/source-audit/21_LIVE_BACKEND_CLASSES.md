# Live Laravel backend class inventory

Checked: 2026-12-24 against the matching deployed `install` source. This lists **273 controller files**, **197 model files**, and **30 service files**. Public method names are extracted statically; traits, inherited methods and dynamic dispatch require source inspection. A class name alone does not prove an endpoint is registered or enabled.

## Controllers

| File | Direct public methods |
| --- | --- |
| `app/Http/Controllers/AddonController.php` | `__construct`, `index`, `create`, `store`, `show`, `list`, `edit`, `update`, `activation`, `check_activation`, `checkVerification`, `checkActivation`, `sendRequest`, `script_activation_check`, `check_registered_addon`, `normalizeDomain`, `isLocalhostDomain`, `copyFolder` |
| `app/Http/Controllers/AddressController.php` | `index`, `create`, `store`, `billing_store`, `show`, `edit`, `edit_billing`, `update`, `billing_update`, `destroy`, `getStates`, `getCities`, `getAreas`, `set_default`, `set_billing`, `getCitiesByCountry` |
| `app/Http/Controllers/Admin/Report/EarningReportController.php` | `__construct`, `index`, `net_sales`, `payouts`, `packageAmountStoreIntoPackagePaymentTable` |
| `app/Http/Controllers/AdminController.php` | `admin_dashboard`, `top_category_products_section`, `inhouse_top_categories`, `inhouse_top_brands`, `SitemapAuthorization`, `top_sellers_products_section`, `CheckSitemapItem`, `top_brands_products_section`, `SitemapItems`, `SitemapGenerator`, `DoSitemapGenerate`, `DeleteSitemapFile`, `DownloadSingleSitemapFile`, `view_all_chat_modal` |
| `app/Http/Controllers/AffiliateController.php` | `__construct`, `index`, `affiliate_option_store`, `configs`, `config_store`, `apply_for_affiliate`, `affiliate_logs_admin`, `store_affiliate_user`, `users`, `show_verification_request`, `approve_user`, `reject_user`, `updateApproved`, `payment_modal`, `payment_store`, `payment_history`, `user_index`, `user_payment_history`, `user_withdraw_request_history`, `payment_settings`, `payment_settings_store`, `processAffiliatePoints`, `processAffiliateStats`, `refferal_users`, `withdraw_request_store`, `affiliate_withdraw_requests`, `affiliate_withdraw_modal`, `withdraw_request_payment_store`, `reject_withdraw_request` |
| `app/Http/Controllers/AIController.php` | `__construct`, `ai_token_usage`, `ai_configuration`, `ai_templates`, `update` |
| `app/Http/Controllers/AizUploadController.php` | `index`, `create`, `show_uploader`, `upload`, `get_uploaded_files`, `destroy`, `bulk_uploaded_files_delete`, `get_preview_files`, `all_file`, `attachment_download`, `file_info` |
| `app/Http/Controllers/AnalyticsController.php` | `__construct`, `dashboard`, `google_analytics_report`, `google_analytics_config`, `google_tag_manager`, `pixel_analytics`, `pixel_conversation_api`, `custom_script`, `global_seo` |
| `app/Http/Controllers/Api/V2/AamarpayController.php` | `pay`, `success`, `fail` |
| `app/Http/Controllers/Api/V2/AddressController.php` | `addresses`, `createShippingAddress`, `updateShippingAddress`, `updateShippingAddressLocation`, `deleteShippingAddress`, `makeShippingAddressDefault`, `updateAddressInCart`, `getShippingInCart`, `updateShippingTypeInCart`, `getCities`, `getStates`, `getCountries`, `getCitiesByState`, `getCitiesByCountry`, `getStatesByCountry`, `getAreasByCity` |
| `app/Http/Controllers/Api/V2/AizUploadController.php` | `index`, `upload`, `get_uploaded_files`, `destroy`, `bulk_uploaded_files_delete`, `get_preview_files`, `all_file`, `attachment_download`, `file_info` |
| `app/Http/Controllers/Api/V2/AuctionProductBidController.php` | `store` |
| `app/Http/Controllers/Api/V2/AuctionProductController.php` | `index`, `details_auction_product`, `bided_products_list`, `user_purchase_history` |
| `app/Http/Controllers/Api/V2/AuthController.php` | `signup`, `resendCode`, `confirmCode`, `login`, `user`, `logout`, `socialLogin`, `guestUserAccountCreate`, `loginSuccess`, `account_deletion`, `getUserInfoByAccessToken` |
| `app/Http/Controllers/Api/V2/BannerController.php` | `index` |
| `app/Http/Controllers/Api/V2/BkashController.php` | `__construct`, `begin`, `callback`, `fail`, `getToken`, `execute`, `query` |
| `app/Http/Controllers/Api/V2/BlogController.php` | `blog_list`, `blog_details`, `test` |
| `app/Http/Controllers/Api/V2/BrandController.php` | `index`, `top` |
| `app/Http/Controllers/Api/V2/BusinessSettingController.php` | `index` |
| `app/Http/Controllers/Api/V2/CarrierController.php` | `index` |
| `app/Http/Controllers/Api/V2/CartController.php` | `summary`, `count`, `getList`, `add`, `changeQuantity`, `process`, `destroy`, `guestCustomerInfoCheck`, `updateCartStatus` |
| `app/Http/Controllers/Api/V2/CategoryController.php` | `index`, `info`, `featured`, `home`, `top` |
| `app/Http/Controllers/Api/V2/ChatController.php` | `conversations`, `conversations_show`, `messages`, `insert_message`, `get_new_messages`, `create_conversation`, `send_message_to_seller` |
| `app/Http/Controllers/Api/V2/CheckoutController.php` | `apply_coupon_code`, `remove_coupon_code` |
| `app/Http/Controllers/Api/V2/ClubpointController.php` | `get_list`, `convert_into_wallet` |
| `app/Http/Controllers/Api/V2/ColorController.php` | `index` |
| `app/Http/Controllers/Api/V2/ConfigController.php` | `addon_list`, `activated_social_login`, `business_settings` |
| `app/Http/Controllers/Api/V2/Controller.php` | `success`, `failed` |
| `app/Http/Controllers/Api/V2/CouponController.php` | `apply`, `couponList`, `getCouponProducts` |
| `app/Http/Controllers/Api/V2/CurrencyController.php` | `index` |
| `app/Http/Controllers/Api/V2/CustomerController.php` | `show` |
| `app/Http/Controllers/Api/V2/CustomerFileUploadController.php` | `index`, `upload`, `destroy`, `bulk_uploaded_files_delete`, `get_preview_files`, `all_file`, `attachment_download`, `file_info` |
| `app/Http/Controllers/Api/V2/CustomerPackageController.php` | `customer_packages_list`, `purchase_package_free`, `purchase_package_offline` |
| `app/Http/Controllers/Api/V2/CustomerProductController.php` | `all`, `ownProducts`, `relatedProducts`, `productDetails`, `store`, `update`, `delete`, `changeStatus` |
| `app/Http/Controllers/Api/V2/DeliveryBoyController.php` | `dashboard_summary`, `assigned_delivery`, `picked_up_delivery`, `on_the_way_delivery`, `completed_delivery`, `pending_delivery`, `cancelled_delivery`, `collection`, `earning`, `collection_summary`, `earning_summary`, `change_delivery_status`, `cancel_request_list`, `cancel_request`, `details`, `items` |
| `app/Http/Controllers/Api/V2/DigitalProductController.php` | `download` |
| `app/Http/Controllers/Api/V2/FileController.php` | `index`, `imageUpload` |
| `app/Http/Controllers/Api/V2/FileUploadController.php` | `image_upload` |
| `app/Http/Controllers/Api/V2/FilterController.php` | `categories`, `brands` |
| `app/Http/Controllers/Api/V2/FlashDealController.php` | `index`, `info`, `banners`, `products` |
| `app/Http/Controllers/Api/V2/FlutterwaveController.php` | `getUrl`, `initialize`, `callback` |
| `app/Http/Controllers/Api/V2/FollowSellerController.php` | `index`, `store`, `remove`, `checkFollow` |
| `app/Http/Controllers/Api/V2/GeneralSettingController.php` | `index` |
| `app/Http/Controllers/Api/V2/HomeCategoryController.php` | `index` |
| `app/Http/Controllers/Api/V2/InstamojoController.php` | `pay`, `success` |
| `app/Http/Controllers/Api/V2/InvoiceController.php` | `invoice_download` |
| `app/Http/Controllers/Api/V2/IyzicoController.php` | `init`, `callback`, `payment_success` |
| `app/Http/Controllers/Api/V2/KhaltiController.php` | `pay`, `paymentDone` |
| `app/Http/Controllers/Api/V2/LanguageController.php` | `getList` |
| `app/Http/Controllers/Api/V2/MyfatoorahController.php` | `__construct`, `pay`, `callback` |
| `app/Http/Controllers/Api/V2/NagadController.php` | `__construct`, `begin`, `getSession`, `verify`, `process` |
| `app/Http/Controllers/Api/V2/NotificationController.php` | `allNotification`, `unreadNotifications`, `bulkDelete`, `notificationMarkAsRead` |
| `app/Http/Controllers/Api/V2/OfflinePaymentController.php` | `submit` |
| `app/Http/Controllers/Api/V2/OfflinePayoutController.php` | `list` |
| `app/Http/Controllers/Api/V2/OnlinePaymentController.php` | `init`, `paymentSuccess`, `paymentFailed` |
| `app/Http/Controllers/Api/V2/OrderController.php` | `store`, `order_cancel` |
| `app/Http/Controllers/Api/V2/PageController.php` | `get_page_data` |
| `app/Http/Controllers/Api/V2/PasswordResetController.php` | `forgetRequest`, `confirmReset`, `resendCode` |
| `app/Http/Controllers/Api/V2/PayfastController.php` | `pay`, `payfast_notify`, `payfast_success`, `payfast_return`, `payfast_cancel`, `incomplete` |
| `app/Http/Controllers/Api/V2/PaymentController.php` | `cashOnDelivery`, `manualPayment` |
| `app/Http/Controllers/Api/V2/PaymentInformationController.php` | `list`, `store`, `update` |
| `app/Http/Controllers/Api/V2/PaymentTypesController.php` | `getList` |
| `app/Http/Controllers/Api/V2/PaypalController.php` | `getUrl`, `getCancel`, `getDone` |
| `app/Http/Controllers/Api/V2/PaystackController.php` | `init`, `payment_success` |
| `app/Http/Controllers/Api/V2/PaytmController.php` | `pay`, `callback` |
| `app/Http/Controllers/Api/V2/PhonepeController.php` | `pay`, `payByV1`, `payByV2`, `phonepe_redirecturl`, `phonepe_callbackUrl`, `getPhonePayCredentials` |
| `app/Http/Controllers/Api/V2/PolicyController.php` | `sellerPolicy`, `supportPolicy`, `returnPolicy` |
| `app/Http/Controllers/Api/V2/ProductController.php` | `index`, `show`, `product_details`, `getPrice`, `seller`, `categoryProducts`, `brand`, `getBrands`, `todaysDeal`, `flashDeal`, `featured`, `inhouse`, `digital`, `bestSeller`, `frequentlyBought`, `topFromSeller`, `search`, `variantPrice`, `lastViewedProducts`, `sellerProducts`, `relatedProducts`, `queriesProducts`, `storeQueriesProducts` |
| `app/Http/Controllers/Api/V2/ProfileController.php` | `counters`, `update`, `update_device_token`, `updateImage`, `imageUpload`, `checkIfPhoneAndEmailAvailable` |
| `app/Http/Controllers/Api/V2/PurchaseHistoryController.php` | `index`, `details`, `items`, `digital_purchased_list`, `re_order` |
| `app/Http/Controllers/Api/V2/RazorpayController.php` | `payWithRazorpay`, `payment`, `payment_success` |
| `app/Http/Controllers/Api/V2/RefundRequestController.php` | `get_list`, `send`, `reasonList`, `details`, `dispute_send` |
| `app/Http/Controllers/Api/V2/ReviewController.php` | `index`, `submit` |
| `app/Http/Controllers/Api/V2/SearchSuggestionController.php` | `getList` |
| `app/Http/Controllers/Api/V2/Seller/CategoryController.php` | `__construct`, `index`, `update` |
| `app/Http/Controllers/Api/V2/Seller/Controller.php` | `success`, `failed` |
| `app/Http/Controllers/Api/V2/Seller/ConversationController.php` | `index`, `send_message_to_customer`, `show`, `showMessages`, `destroy` |
| `app/Http/Controllers/Api/V2/Seller/CouponController.php` | `index`, `store`, `edit`, `update`, `destroy`, `coupon_for_product` |
| `app/Http/Controllers/Api/V2/Seller/DigitalProductController.php` | `index`, `getCategory`, `store`, `edit`, `update`, `destroy`, `download` |
| `app/Http/Controllers/Api/V2/Seller/OrderController.php` | `getOrderList`, `getOrderDetails`, `getOrderItems`, `update_delivery_status`, `update_payment_status` |
| `app/Http/Controllers/Api/V2/Seller/PaymentController.php` | `getHistory` |
| `app/Http/Controllers/Api/V2/Seller/PosController.php` | `productsList`, `getCustomers`, `updateSessionUser`, `getShippingAddress`, `posConfigurationUpdate`, `posConfiguration`, `createShippingAddress`, `addToCart`, `getUserCartData`, `updateQuantity`, `removeFromCart`, `orderStore` |
| `app/Http/Controllers/Api/V2/Seller/ProductController.php` | `__construct`, `index`, `getCategory`, `getBrands`, `getTaxes`, `getAttributes`, `getColors`, `store`, `edit`, `update`, `change_status`, `change_featured_status`, `duplicate`, `destroy`, `product_reviews`, `product_review_details`, `remainingUploads`, `productSearch`, `getUnit`, `getRefundNotes`, `getWarrantyNotes`, `getDeliveryNotes`, `getShippingNotes`, `getSizeCharts`, `viewSizeCharts`, `assignSizeChart`, `viewAssignSizeChart`, `product_search_for_size_chart` |
| `app/Http/Controllers/Api/V2/Seller/ProductQueryController.php` | `product_queries`, `product_queries_show`, `product_queries_reply` |
| `app/Http/Controllers/Api/V2/Seller/RefundController.php` | `index`, `request_approval_vendor`, `reject_refund_request` |
| `app/Http/Controllers/Api/V2/Seller/SellerAuctionProductController.php` | `index`, `store`, `edit`, `update`, `destroy`, `productBids`, `bidDestroy`, `getAuctionOrderList` |
| `app/Http/Controllers/Api/V2/Seller/SellerFileUploadController.php` | `index`, `upload`, `destroy`, `bulk_uploaded_files_delete`, `get_preview_files`, `all_file`, `attachment_download`, `file_info` |
| `app/Http/Controllers/Api/V2/Seller/SellerHubController.php` | `__construct`, `all`, `notices`, `all_requests`, `storeRequest`, `promotions`, `messages`, `sendMessage`, `promotional_product_list`, `update_promotional_product`, `markAsFlashSale`, `markAsTodaysDeal`, `markAsFeatured`, `getActiveFlashSalesForSeller` |
| `app/Http/Controllers/Api/V2/Seller/SellerPackageController.php` | `seller_packages_list`, `purchase_free_package`, `purchase_package_offline` |
| `app/Http/Controllers/Api/V2/Seller/SellerPackagePaymentController.php` | `index`, `offline_payment_request`, `offline_payment_approval`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/Api/V2/Seller/ShopController.php` | `index`, `update`, `sales_stat`, `category_wise_products`, `top_12_products`, `info`, `pacakge`, `profile`, `payment_histories`, `collection_histories`, `store`, `getVerifyForm`, `store_verify_info`, `fulfilment_rate`, `getColor` |
| `app/Http/Controllers/Api/V2/Seller/WholesaleProductController.php` | `__construct`, `wholesale_products`, `product_store`, `product_edit`, `product_update`, `product_destroy` |
| `app/Http/Controllers/Api/V2/Seller/WithdrawRequestController.php` | `index`, `store` |
| `app/Http/Controllers/Api/V2/SellerController.php` | `topSellers` |
| `app/Http/Controllers/Api/V2/ShippingController.php` | `pickup_list`, `shipping_cost`, `getDeliveryInfo` |
| `app/Http/Controllers/Api/V2/ShopController.php` | `index`, `info`, `shopOfUser`, `allProducts`, `topSellingProducts`, `featuredProducts`, `newProducts`, `brands` |
| `app/Http/Controllers/Api/V2/SliderController.php` | `sliders`, `bannerOne`, `bannerTwo`, `bannerThree` |
| `app/Http/Controllers/Api/V2/SslCommerzController.php` | `__construct`, `begin`, `payment_success`, `payment_process`, `payment_fail`, `payment_cancel`, `initiate`, `sendRequest`, `setSSLCommerzMode`, `sslcommerz_validate`, `SSLCOMMERZ_hash_varify`, `_get_image`, `getResultData` |
| `app/Http/Controllers/Api/V2/StripeController.php` | `stripe`, `create_checkout_session`, `payment_success`, `cancel` |
| `app/Http/Controllers/Api/V2/SubCategoryController.php` | `index` |
| `app/Http/Controllers/Api/V2/UserController.php` | `info`, `updateName`, `getUserInfoByAccessToken` |
| `app/Http/Controllers/Api/V2/WalletController.php` | `balance`, `walletRechargeHistory`, `processPayment`, `offline_recharge` |
| `app/Http/Controllers/Api/V2/WholesaleProductController.php` | `all_wholesale_products`, `wholesale_product_details` |
| `app/Http/Controllers/Api/V2/WishlistController.php` | `index`, `add`, `remove`, `isProductInWishlist` |
| `app/Http/Controllers/AreaController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy`, `updateStatus` |
| `app/Http/Controllers/AttributeController.php` | `__construct`, `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_attribute_delete`, `admin_ajax_add_attribute_modal`, `admin_ajax_add_attribute_store`, `colors`, `colors_filter`, `colors_create`, `store_color`, `edit_color`, `update_color`, `destroy_color`, `bulk_color_delete`, `admin_ajax_add_color_modal`, `admin_ajax_add_color_store` |
| `app/Http/Controllers/AttributeValueController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/AuctionProductBidController.php` | `__construct`, `index`, `create`, `store`, `product_bids_admin`, `product_bids_seller`, `edit`, `update`, `bid_destroy_admin`, `bid_destroy_seller` |
| `app/Http/Controllers/AuctionProductController.php` | `__construct`, `all_auction_product_list`, `inhouse_auction_products`, `seller_auction_products`, `auction_product_list_seller`, `product_create_admin`, `product_create_seller`, `product_store_admin`, `product_store_seller`, `product_destroy_admin`, `product_destroy_seller`, `product_edit_admin`, `product_edit_seller`, `product_update_admin`, `product_update_seller`, `get_products_by_brand`, `updatePublished`, `all_auction_products`, `auction_product_details`, `purchase_history_user`, `admin_auction_product_orders`, `auction_orders_show`, `seller_auction_product_orders` |
| `app/Http/Controllers/Auth/ForgotPasswordController.php` | `__construct`, `sendResetLinkEmail` |
| `app/Http/Controllers/Auth/LoginController.php` | `redirectToProvider`, `handleAppleCallback`, `handleProviderCallback`, `mobileHandleProviderCallback`, `authenticated`, `logout`, `account_deletion`, `__construct`, `handle_demo_login` |
| `app/Http/Controllers/Auth/RegisterController.php` | `__construct`, `register` |
| `app/Http/Controllers/Auth/ResetPasswordController.php` | `__construct` |
| `app/Http/Controllers/Auth/VerificationController.php` | `__construct`, `show`, `resend`, `verification_confirmation` |
| `app/Http/Controllers/BidController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/BlogCategoryController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/BlogController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `change_status`, `destroy`, `all_blog`, `blog_details`, `generateSlug` |
| `app/Http/Controllers/BrandBulkUploadController.php` | `__construct`, `index`, `export`, `download_demo`, `bulk_upload` |
| `app/Http/Controllers/BrandController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `get_brands_by_filter`, `bulk_brands_delete`, `showCategories`, `admin_ajax_add_brand_modal`, `admin_ajax_add_brand_store` |
| `app/Http/Controllers/BusinessSettingsController.php` | `__construct`, `general_setting`, `activation`, `social_login`, `smtp_settings`, `google_recaptcha`, `google_map`, `google_firebase`, `whatsappChat`, `facebook_comment`, `facebook_catalogue_update`, `payment_method`, `file_system`, `payment_method_update`, `google_analytics_update`, `google_merchant_update`, `google_recaptcha_update`, `google_map_update`, `google_firebase_update`, `whatsappChatUpdate`, `facebook_comment_update`, `facebook_pixel_update`, `env_key_update`, `overWriteEnvFile`, `seller_verification_form`, `seller_verification_form_update`, `update`, `updateActivationSettings`, `updatePaymentActivationSettings`, `updateShippingActivationSettings`, `updateActivationSettingsInEnv`, `vendor_commission`, `shipping_configuration`, `shipping_method`, `shipping_configuration_update`, `import_data`, `import_data`, `stateBasedShippingSettings`, `select_header`, `select_footer`, `select_all_category_layout`, `select_megamenu`, `customProductVisitorsUpdate`, `select_font_family`, `business_settings`, `general_info`, `order_config`, `invoice_config`, `order_tracking_config`, `shipping_label_config`, `thermal_printer_config`, `business_info_update`, `ai_config_update`, `invoice_config_update`, `order_tracking_config_update`, `shipping_label_update`, `thermal_printer_update` |
| `app/Http/Controllers/CarrierController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy`, `updateStatus` |
| `app/Http/Controllers/CartController.php` | `index`, `showCartModal`, `selectVariantCanvas`, `showCartModalAuction`, `addToCart`, `removeFromCart`, `updateQuantity`, `updateCartStatus` |
| `app/Http/Controllers/CategoryBulkUploadController.php` | `__construct`, `index`, `download_demo`, `export`, `bulk_upload` |
| `app/Http/Controllers/CategoryController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `updateFeatured`, `updateHot`, `categoriesByType`, `categoriesWiseProductDiscount`, `categoriesWiseProductDiscountFilter`, `categoriesWiseCommission`, `categoriesWiseCommissionUpdate`, `get_categories_by_filter`, `category_details`, `bulk_categories_featured`, `bulk_categories_hot`, `bulk_categories_delete`, `admin_ajax_add_category_modal`, `admin_ajax_add_category_store` |
| `app/Http/Controllers/CheckoutController.php` | `__construct`, `index`, `checkout`, `createUser`, `checkout_done1`, `checkout_done`, `get_shipping_info`, `store_shipping_info`, `store_delivery_info`, `apply_coupon_code`, `remove_coupon_code`, `order_confirmed`, `guestCustomerInfoCheck`, `updateDeliveryAddress`, `updateBillingAddress`, `updateDeliveryInfo`, `orderRePayment`, `orderRePaymentDone` |
| `app/Http/Controllers/CityController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy`, `updateStatus`, `getCities`, `getCitiesByCountry` |
| `app/Http/Controllers/ClubPointController.php` | `__construct`, `configure_index`, `index`, `userpoint_index`, `set_point`, `set_products_point`, `set_all_products_point`, `set_point_edit`, `update_product_point`, `convert_rate_store`, `point_for_review_store`, `processClubPoints`, `club_point_detail`, `convert_point_into_wallet`, `updateBusinessSettings` |
| `app/Http/Controllers/CommissionController.php` | `pay_to_seller`, `seller_payment_done`, `calculateCommission` |
| `app/Http/Controllers/CompareController.php` | `index`, `reset`, `addToCompare`, `details` |
| `app/Http/Controllers/ContactController.php` | `__construct`, `index`, `query_modal`, `reply_modal`, `reply`, `contact` |
| `app/Http/Controllers/Controller.php` | — |
| `app/Http/Controllers/ConversationController.php` | `__construct`, `index`, `admin_index`, `create`, `store`, `send_message_to_seller`, `show`, `refresh`, `admin_show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/CountryController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `updateStatus` |
| `app/Http/Controllers/CouponController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_delete`, `get_coupon_form`, `get_coupon_form_edit`, `updateStatus`, `filter`, `coupon_product_search` |
| `app/Http/Controllers/CourierManagementController.php` | `index`, `show`, `steadfastSettings`, `save`, `createShipment`, `refreshStatus`, `reconcileShipment` |
| `app/Http/Controllers/CurrencyController.php` | `__construct`, `changeCurrency`, `currency`, `updateYourCurrency`, `create`, `edit`, `store`, `update_status` |
| `app/Http/Controllers/CustomAlertController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_custom_alerts_delete`, `update_status`, `sale_alert_edit` |
| `app/Http/Controllers/CustomerController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_customer_delete`, `filter_customer`, `login`, `ban`, `suspicious`, `unverifiedCustomers` |
| `app/Http/Controllers/CustomerPackageController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `purchase_package`, `purchase_payment_done`, `purchase_payment_done1`, `purchase_package_offline` |
| `app/Http/Controllers/CustomerPackagePaymentController.php` | `__construct`, `index`, `offline_payment_request`, `offline_payment_approval`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/CustomerProductController.php` | `__construct`, `index`, `customer_product_index`, `filter`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `destroy_by_admin`, `bulk_classified_products_delete`, `updateStatus`, `updatePublished`, `customer_products_listing`, `customer_product`, `search` |
| `app/Http/Controllers/CustomizationController.php` | `settings`, `smartSearch`, `saveSmartSearch`, `mediaSearch`, `saveMediaSearch`, `kaziApi`, `saveKaziApi`, `testKaziApi` |
| `app/Http/Controllers/CustomLabelController.php` | `__construct`, `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_custom_label_delete`, `updateSellerAccess`, `update_status`, `status_update`, `custom_label_product_search`, `product_add`, `product_edit` |
| `app/Http/Controllers/CustomSaleAlertController.php` | `index`, `products`, `products_update` |
| `app/Http/Controllers/DeliveryBoyController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `ban`, `order_collection_form`, `collection_from_delivery_boy`, `delivery_earning_form`, `paid_to_delivery_boy`, `delivery_boys_payment_histories`, `delivery_boys_collection_histories`, `delivery_boys_cancel_request_list`, `cancel_request_list`, `delivery_boy_configure`, `order_detail`, `assigned_delivery`, `pickup_delivery`, `on_the_way_deliveries`, `completed_delivery`, `pending_delivery`, `cancelled_delivery`, `total_collection`, `total_earning`, `cancel_request`, `store_delivery_history` |
| `app/Http/Controllers/DemoController.php` | `__construct`, `cron_1`, `cron_2`, `drop_all_tables`, `import_demo_sql`, `extract_uploads`, `remove_folder`, `migrate_attribute_values`, `convertTaxes`, `convert_assets`, `convert_category`, `insert_product_variant_forcefully`, `update_seller_id_in_orders`, `update_seller_id_in_order`, `setCategoryToProductCategory` |
| `app/Http/Controllers/DigitalProductController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `download` |
| `app/Http/Controllers/DynamicPopupController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_dynamic_popup_delete`, `update_status` |
| `app/Http/Controllers/ElementController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `store_element_type`, `edit_element_type`, `update_element_type`, `destroy_element_type`, `show_element_style`, `store_element_style`, `destroy_element_style` |
| `app/Http/Controllers/EmailTemplateController.php` | `__construct`, `all_email`, `filter`, `create`, `store`, `show`, `edit`, `update`, `updateStatus`, `destroy` |
| `app/Http/Controllers/ExternalSourcingAdminController.php` | `index`, `show`, `updateStatus` |
| `app/Http/Controllers/ExternalSourcingOrderController.php` | `showProduct`, `storeOrder`, `confirmation`, `searchByImage` |
| `app/Http/Controllers/FacebookCatalogueController.php` | `__construct`, `productFeedGenerate`, `generateXMLFeed`, `generateCSVFeed`, `exportProducts`, `get_catalogue_products`, `productUpdateToCatalog`, `catalogue_products_search`, `xmlFeed`, `manualPushToCatalog`, `pushSingleProduct`, `catalogue_configuration` |
| `app/Http/Controllers/FinalUpdateController.php` | `step0`, `addNotificationType`, `setCategoryToProductCategory`, `setAdmnRole`, `convertSellerIntoShop`, `convertSellerIntoUser`, `convertSellerPackageIntoShop`, `convertTaxes`, `convertTrasnalations`, `convertColorsName`, `convertRatingAndSales`, `writeEnvironmentFile`, `updatePermission` |
| `app/Http/Controllers/FlashDealController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_flash_deal_delete`, `update_status`, `update_featured`, `product_discount`, `product_discount_edit`, `filter_flash_deal`, `flash_deal_product_search`, `update_product_discount`, `admin_ajax_add_flash_sale_modal`, `admin_ajax_add_flash_sale_store` |
| `app/Http/Controllers/FollowSellerController.php` | `index`, `store`, `remove` |
| `app/Http/Controllers/GoogleMerchantCenterController.php` | `__construct`, `productFeedGenerate`, `generateXMLFeed`, `generateCSVFeed`, `exportProducts`, `get_gmc_products`, `productUpdateToGMC`, `gmc_products_search`, `xmlFeed`, `manualPushToGoogle`, `pushSingleProduct`, `gmc_configuration` |
| `app/Http/Controllers/HomeController.php` | `index`, `load_todays_deal_section`, `load_newest_product_section`, `load_featured_section`, `load_best_selling_section`, `load_auction_products_section`, `load_home_categories_section`, `load_best_sellers_section`, `load_preorder_featured_products_section`, `login`, `verifyRegEmailorPhone`, `registration`, `cart_login`, `__construct`, `dashboard`, `profile`, `userProfileUpdate`, `userVerifyInfoUpdate`, `flash_deal_details`, `trackOrder`, `product`, `shop`, `filter_shop`, `all_categories`, `all_brands`, `home_settings`, `top_10_settings`, `variant_price`, `sellerpolicy`, `returnpolicy`, `supportpolicy`, `terms`, `privacypolicy`, `get_category_items`, `premium_package_index`, `new_verify`, `update_email`, `send_email_change_verification_mail`, `email_change_callback`, `reset_password_with_code`, `all_flash_deals`, `todays_deal`, `best_selling`, `same_sellers_products`, `featured_products`, `all_seller`, `all_coupons`, `inhouse_products`, `sendRegVerificationCode`, `regVerifyCode`, `wallet_recharge_success`, `regVerifyCodeConfirmation`, `sendEmailUpdateVerificationCode`, `product_reviews`, `markOtpAlertSeen`, `resetSellerMonthlyTokens` |
| `app/Http/Controllers/InstallController.php` | `step0`, `step1`, `step2`, `step3`, `step4`, `step5`, `purchase_code`, `system_settings`, `database_installation`, `import_sql`, `import_sql_with_demo`, `writeEnvironmentFile` |
| `app/Http/Controllers/InvoiceController.php` | `invoice_download`, `invoice_print`, `bulk_invoice_download`, `thermal_invoice_download`, `bulk_invoice_print`, `invoice_printer`, `bulk_thermal_invoice_print` |
| `app/Http/Controllers/LanguageController.php` | `__construct`, `changeLanguage`, `index`, `create`, `store`, `show`, `edit`, `update`, `key_value_store`, `update_status`, `update_rtl_status`, `destroy`, `importEnglishFile`, `showAppTranlsationView`, `storeAppTranlsation`, `sycnTranslations`, `googleTranslations`, `exportARBFile`, `get_translation` |
| `app/Http/Controllers/ManualPaymentMethodController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `submit_offline_payment`, `offline_recharge_modal`, `offline_customer_package_purchase_modal`, `offline_seller_package_purchase_modal`, `offline_order_re_payment_modal`, `wallet_recharge_modal`, `wallet_recharge_make_payment`, `payment_receipt_show` |
| `app/Http/Controllers/MarketingController.php` | `dashboard` |
| `app/Http/Controllers/MeasurementPointsController.php` | `__construct`, `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_measurement_points_delete`, `admin_ajax_add_measurement_point_modal`, `admin_ajax_add_measurement_point_store` |
| `app/Http/Controllers/MessageController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/NewsletterController.php` | `__construct`, `index`, `send`, `testEmail` |
| `app/Http/Controllers/NewUpdateController.php` | `step0`, `addNotificationType`, `setCategoryToProductCategory`, `setAdmnRole`, `convertSellerIntoShop`, `convertSellerIntoUser`, `convertSellerPackageIntoShop`, `convertTaxes`, `convertTrasnalations`, `convertColorsName`, `convertRatingAndSales`, `writeEnvironmentFile`, `updatePermission` |
| `app/Http/Controllers/NoteController.php` | `__construct`, `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_note_delete`, `getNotes`, `getSingleNote`, `updateSellerAccess`, `admin_ajax_add_note_modal`, `admin_ajax_add_note_store` |
| `app/Http/Controllers/NotificationController.php` | `__construct`, `adminIndex`, `customerIndex`, `notificationSettings`, `customNotification`, `sendCustomNotification`, `customNotificationHistory`, `bulkDeleteAdmin`, `bulkDeleteCustomer`, `bulkDelete`, `readAndRedirect`, `nonLinkableNotificationRead`, `customNotificationSingleDelete`, `customNotificationBulkDelete`, `customNotificationDelete`, `customNotifiedCustomersList`, `view_all_notication_modal` |
| `app/Http/Controllers/NotificationTypeController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `updateStatus`, `bulkDelete`, `getDefaulText` |
| `app/Http/Controllers/OfflinePayoutMethodController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `delete`, `filter`, `bulk_delete` |
| `app/Http/Controllers/OrderController.php` | `__construct`, `all_orders`, `show`, `create`, `store`, `edit`, `update`, `destroy`, `single_order_delete`, `bulk_order_delete`, `order_details`, `update_delivery_status`, `update_tracking_code`, `updateNote`, `update_payment_status`, `assign_delivery_boy`, `orderBulkExport`, `unpaid_order_payment_notification_send`, `get_filter_orders`, `manage_order_modal` |
| `app/Http/Controllers/OTPController.php` | `__construct`, `configure_index`, `loginConfigure`, `updateActivationSettings`, `update_credentials`, `overWriteEnvFile` |
| `app/Http/Controllers/OTPVerificationController.php` | `verification`, `verify_phone`, `resend_verificcation_code`, `reset_password_with_code`, `send_code`, `send_order_code`, `send_delivery_status`, `send_payment_status`, `account_opening`, `sendOtp`, `resendOtp`, `handleOtpSending`, `otpVerificationPage`, `validateOtpCode`, `activate_otp_for_cashOnDelivery_and_wallet`, `purchaseOtpSending`, `sendPurchaseOtp`, `verifyPurchaseOtp`, `guestOtpSending`, `sendGuestOtp`, `verifyGuestOtp` |
| `app/Http/Controllers/PageController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `show_custom_page`, `mobile_custom_page`, `getChildCategories` |
| `app/Http/Controllers/Payment/AamarpayController.php` | `pay`, `success`, `fail` |
| `app/Http/Controllers/Payment/AuthorizenetController.php` | `__construct`, `pay`, `handleonlinepay`, `cardType` |
| `app/Http/Controllers/Payment/BkashController.php` | `__construct`, `pay`, `create_payment`, `getToken`, `callback`, `execute`, `query`, `success` |
| `app/Http/Controllers/Payment/CashOnDeliveryController.php` | `pay` |
| `app/Http/Controllers/Payment/InstamojoController.php` | `pay`, `success` |
| `app/Http/Controllers/Payment/IyzicoController.php` | `index`, `pay`, `initPayment`, `callback` |
| `app/Http/Controllers/Payment/KhaltiController.php` | `pay`, `paymentDone` |
| `app/Http/Controllers/Payment/MercadopagoController.php` | `pay`, `paymentstatus`, `callback` |
| `app/Http/Controllers/Payment/MyfatoorahController.php` | `__construct`, `pay`, `callback` |
| `app/Http/Controllers/Payment/NagadController.php` | `__construct`, `tnx`, `amount`, `pay`, `verify` |
| `app/Http/Controllers/Payment/NgeniusController.php` | `pay`, `cart_payment_callback`, `order_re_payment_callback`, `wallet_payment_callback`, `customer_package_payment_callback`, `seller_package_payment_callback` |
| `app/Http/Controllers/Payment/PayhereController.php` | `__construct`, `pay`, `checkout_testing`, `wallet_testing`, `customer_package_payment_testing`, `checkout_notify`, `checkout_return`, `checkout_cancel`, `checkout_success`, `checkout_incomplete`, `orderRepaymentNotify`, `orderRepaymentReturn`, `orderRepaymentCancel`, `orderRepaymentSuccess`, `orderRepaymentIncomplete`, `wallet_notify`, `wallet_return`, `wallet_cancel`, `wallet_success`, `wallet_incomplete`, `customer_package_notify`, `customer_package_return`, `customer_package_cancel`, `customer_package_success`, `customer_package_incomplete`, `sellerPackageNotify`, `sellerPackageReturn`, `sellerPackageCancel`, `sellerPackageSuccess`, `sellerPackageIncomplete` |
| `app/Http/Controllers/Payment/PaykuController.php` | `pay`, `return`, `notify`, `callback` |
| `app/Http/Controllers/Payment/PaymobController.php` | `pay`, `getToken`, `createOrder`, `getPaymentToken`, `callback` |
| `app/Http/Controllers/Payment/PaypalController.php` | `pay`, `getCancel`, `getDone` |
| `app/Http/Controllers/Payment/PaystackController.php` | `pay`, `paystackNewCallback`, `handleGatewayCallback` |
| `app/Http/Controllers/Payment/PaytmController.php` | `__construct`, `pay`, `callback`, `credentials_index`, `update_credentials`, `overWriteEnvFile` |
| `app/Http/Controllers/Payment/PhonepeController.php` | `pay`, `payByV1`, `payByV2`, `phonepe_redirecturl`, `phonepe_callbackUrl` |
| `app/Http/Controllers/Payment/RazorpayController.php` | `pay`, `payment` |
| `app/Http/Controllers/Payment/SslcommerzController.php` | `pay`, `success`, `fail`, `cancel`, `ipn` |
| `app/Http/Controllers/Payment/StripeController.php` | `pay`, `create_checkout_session`, `checkout_payment_detail`, `success`, `cancel` |
| `app/Http/Controllers/Payment/TapController.php` | `pay`, `callback` |
| `app/Http/Controllers/Payment/ToyyibpayController.php` | `pay`, `paymentstatus`, `callback` |
| `app/Http/Controllers/Payment/VoguepayController.php` | `pay`, `paymentSuccess`, `handleCallback`, `paymentFailure` |
| `app/Http/Controllers/Payment/WalletController.php` | `pay` |
| `app/Http/Controllers/PaymentController.php` | `__construct`, `payment_histories`, `filter`, `create`, `store`, `show`, `history_filter`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/PaymentInformationController.php` | `create`, `ajax_create`, `store`, `ajax_store`, `edit`, `ajax_edit`, `ajax_list`, `update`, `ajax_update`, `destroy`, `set_default` |
| `app/Http/Controllers/PickupController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy`, `getPickupAddresses`, `bulk_delete`, `filter`, `updateStatus` |
| `app/Http/Controllers/PickupPointController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/PolicyController.php` | `index`, `store` |
| `app/Http/Controllers/PosController.php` | `__construct`, `index`, `search`, `addToCart`, `updateQuantity`, `removeFromCart`, `getShippingAddress`, `set_shipping_address`, `updateSessionUserCartData`, `setDiscount`, `setShipping`, `get_order_summary`, `order_store`, `configuration`, `invoice`, `getCustomers`, `posOrders`, `all_pos_products`, `productUpdatetoPOS`, `pos_products_search` |
| `app/Http/Controllers/ProductBulkUploadController.php` | `__construct`, `index`, `export`, `download_demo`, `bulk_upload` |
| `app/Http/Controllers/ProductController.php` | `__construct`, `admin_products`, `seller_products`, `all_products`, `get_filter_products`, `create`, `add_more_choice_option`, `store`, `store_as_draft`, `show`, `admin_product_edit`, `seller_product_edit`, `update`, `destroy`, `single_product_delete`, `bulk_product_delete`, `duplicate`, `get_products_by_brand`, `updateTodaysDeal`, `bulk_product_todays_deal`, `updatePublished`, `bulk_product_publish`, `updateProductApproval`, `updateFeatured`, `bulk_product_featured`, `sku_combination`, `sku_combination_edit`, `product_search`, `products_search`, `get_selected_products`, `setProductDiscount`, `smartBar`, `updateBusinessSettings`, `stockShow`, `bulk_product_stock_update`, `get_products_byCategory`, `generateWithAI`, `dashboard` |
| `app/Http/Controllers/ProductQueryController.php` | `__construct`, `index`, `show`, `store`, `reply` |
| `app/Http/Controllers/ProfileController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/PromotionalProductController.php` | `__construct`, `index`, `seller_index`, `dashboard`, `update`, `search`, `filter`, `seller_filter` |
| `app/Http/Controllers/PurchaseHistoryController.php` | `index`, `digital_index`, `purchase_history_details`, `download`, `order_cancel`, `re_order`, `filterOrders` |
| `app/Http/Controllers/RefundReasonController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `filter`, `bulk_update`, `storeAjax`, `update_status` |
| `app/Http/Controllers/RefundRequestController.php` | `__construct`, `request_store`, `dispute_request_store`, `vendor_index`, `seller_filter`, `seller_refund_configuration`, `customer_index`, `refund_config`, `refund_time_update`, `refund_sticker_update`, `admin_index`, `admin_dispute_index`, `filter_refund_request`, `filter_dispute_refund_request`, `request_approval_vendor`, `refund_pay`, `dispute_refund_pay`, `refund_offline_pay`, `dispute_refund_offline_pay`, `reject_refund_request`, `refund_request_send_page`, `dispute_refund_request_send_page`, `reason_view`, `reject_reason_view`, `categoriesWiseProductRefund`, `filter_categories`, `sellerCategoriesWiseProductRefund`, `seller_filter_categories`, `updateRefundSettings`, `checkRefundableCategory`, `checkSellerRefundableCategory`, `order_details_update`, `refund_offline_modal`, `payment_info_modal`, `reject_refund_modal`, `refund_request_view`, `dispute_refund_time_update`, `updateBulkRefundDaysAssign` |
| `app/Http/Controllers/ReportController.php` | `__construct`, `stock_report`, `in_house_sale_report`, `seller_sale_report`, `wish_report`, `user_search_report`, `commission_history`, `wallet_transaction_history` |
| `app/Http/Controllers/ReviewController.php` | `__construct`, `index`, `filter`, `detailReviews`, `detailFilter`, `create`, `customReviewCreate`, `store`, `customReviewEdit`, `customReviewUpdate`, `show`, `edit`, `update`, `destroy`, `updatePublished`, `updateBulkPublished`, `product_review_modal`, `getProductByCategory` |
| `app/Http/Controllers/RoleController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `add_permission`, `create_admin_permissions` |
| `app/Http/Controllers/SearchController.php` | `index`, `index2`, `listing`, `listingByCategory`, `listingByBrand`, `ajax_search`, `store`, `categoryProductCount` |
| `app/Http/Controllers/Seller/AddressController.php` | `store`, `edit`, `update`, `destroy`, `getStates`, `getCities`, `set_default` |
| `app/Http/Controllers/Seller/CommissionHistoryController.php` | `index` |
| `app/Http/Controllers/Seller/Controller.php` | — |
| `app/Http/Controllers/Seller/ConversationController.php` | `index`, `show`, `refresh`, `message_store` |
| `app/Http/Controllers/Seller/CouponController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `get_coupon_form`, `get_coupon_form_edit` |
| `app/Http/Controllers/Seller/CustomLabelController.php` | `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_custom_label_delete`, `status_update`, `custom_label_product_search`, `product_add`, `product_edit` |
| `app/Http/Controllers/Seller/DashboardController.php` | `__construct`, `index`, `view_all_chat_modal` |
| `app/Http/Controllers/Seller/DigitalProductController.php` | `index`, `create`, `store`, `edit`, `update`, `destroy`, `download` |
| `app/Http/Controllers/Seller/InvoiceController.php` | `invoice_download` |
| `app/Http/Controllers/Seller/NoteController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `seller_ajax_add_note_modal`, `seller_ajax_add_note_store` |
| `app/Http/Controllers/Seller/NotificationController.php` | `index`, `bulkDelete`, `readAndRedirect` |
| `app/Http/Controllers/Seller/OrderController.php` | `index`, `show`, `update_delivery_status`, `update_payment_status`, `orderBulkExport`, `get_filter_orders` |
| `app/Http/Controllers/Seller/PaymentController.php` | `index` |
| `app/Http/Controllers/Seller/PosController.php` | `__construct`, `index`, `search`, `addToCart`, `updateQuantity`, `removeFromCart`, `getShippingAddress`, `set_shipping_address`, `updateSessionUserCartData`, `setDiscount`, `setShipping`, `get_order_summary`, `order_store`, `configuration`, `posConfigurationUpdate`, `invoice`, `getCustomers`, `posOrders`, `all_pos_products`, `productUpdatetoPOS`, `pos_products_search` |
| `app/Http/Controllers/Seller/ProductBulkUploadController.php` | `index`, `pdf_download_category`, `pdf_download_brand`, `bulk_upload` |
| `app/Http/Controllers/Seller/ProductController.php` | `__construct`, `index`, `create`, `store`, `store_as_draft`, `edit`, `update`, `sku_combination`, `sku_combination_edit`, `add_more_choice_option`, `updatePublished`, `updateFeatured`, `duplicate`, `single_destroy`, `destroy`, `bulk_product_delete`, `product_search`, `products_search`, `get_selected_products`, `categoriesWiseProductDiscount`, `setProductDiscount`, `get_filter_products`, `stockShow`, `bulk_product_stock_update`, `generateWithAI` |
| `app/Http/Controllers/Seller/ProductQueryController.php` | `index`, `show`, `reply` |
| `app/Http/Controllers/Seller/ProfileController.php` | `index`, `update` |
| `app/Http/Controllers/Seller/PromotionalProductController.php` | `__construct`, `index`, `update`, `search`, `filter`, `productSelectModal`, `markAsTodaysDeal`, `markAsFeatured`, `flashSaleModal`, `getActiveFlashSalesForSeller`, `markAsFlashSale` |
| `app/Http/Controllers/Seller/ReviewController.php` | `index`, `detailReviews` |
| `app/Http/Controllers/Seller/SellerHubController.php` | `view_chat_tab`, `send_chat_message`, `view_notices_tab`, `view_requests_tab`, `view_promotions_tab`, `view_plus_tab`, `storeRequest` |
| `app/Http/Controllers/Seller/SellerWithdrawRequestController.php` | `index`, `store` |
| `app/Http/Controllers/Seller/ShopController.php` | `index`, `shop_design`, `update`, `bannerUpdate`, `verify_form`, `verify_form_store`, `show`, `categoriesWiseCommission` |
| `app/Http/Controllers/Seller/SizeChartController.php` | `__construct`, `index`, `filter`, `search`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_size_chart_delete`, `get_combination`, `storeSizeChartDetail`, `updateCategoryOrProducts` |
| `app/Http/Controllers/Seller/SupportTicketController.php` | `index`, `store`, `send_support_mail_to_admin`, `show`, `ticket_reply_store` |
| `app/Http/Controllers/SellerController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `ajaxDestroy`, `bulk_seller_delete`, `show_verification_request`, `approve_seller`, `reject_seller`, `payment_modal`, `verification_info_modal`, `updateApproved`, `login`, `ban`, `sellerBasedCommission`, `setSellerBasedCommission`, `setSellerCommission`, `editSellerCustomFollowers`, `pendingSellers`, `UpdateSellerRegistration`, `sellerProfile`, `getSellerProfileTab`, `suspicious`, `deleteVerificationFile`, `sellers_gstin_update` |
| `app/Http/Controllers/SellerHubController.php` | `view_single_chat`, `send_chat_message`, `view_chat_list`, `view_notices_tab`, `view_requests_tab`, `view_promotions_tab`, `view_preset_notice_tab`, `view_plus_tab`, `view_plus_notice_tab`, `view_plus_message_tab`, `store_plus_message`, `view_plus_promotion_tab`, `plusPromotion`, `plusPromotionStore`, `plusNoticeStore`, `presetNoticeToggleStatus`, `presetNoticeDelete`, `presetNoticeEdit`, `plusNoticeUpdate`, `seller_requests_index`, `seller_requests_filter` |
| `app/Http/Controllers/SellerPackageController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `packages_payment_list`, `seller_packages_list`, `purchase_package`, `purchase_payment_done`, `unpublish_products`, `purchase_package_offline` |
| `app/Http/Controllers/SellerPackagePaymentController.php` | `__construct`, `index`, `offline_payment_request`, `offline_payment_approval`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/SellerWithdrawRequestController.php` | `__construct`, `index`, `filter`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `payment_modal`, `message_modal` |
| `app/Http/Controllers/ShippingBoxSizeController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy`, `getBoxSizes`, `bulk_delete`, `filter` |
| `app/Http/Controllers/ShippingLabelDownloadController.php` | `shipping_label_download`, `shipping_label_printer`, `bulk_shipping_label_download`, `shipping_label_print`, `bulk_shipping_label_print` |
| `app/Http/Controllers/ShippingSystemController.php` | `shiprocket_configuration`, `steadfast_configuration`, `pathao_configuration`, `redx_configuration` |
| `app/Http/Controllers/ShopController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `destroy`, `verifyRegEmailorPhone`, `sendRegVerificationCode`, `regVerifyCode`, `regVerifyCodeConfirmation` |
| `app/Http/Controllers/SizeChartController.php` | `__construct`, `index`, `filter`, `search`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `bulk_size_chart_delete`, `get_combination`, `storeSizeChartDetail`, `updateCategoryOrProducts`, `updateSellerAccess` |
| `app/Http/Controllers/SliderController.php` | `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/SmsController.php` | `__construct`, `index`, `send` |
| `app/Http/Controllers/SmsTemplateController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/SSLCommerz.php` | `__construct`, `initiate`, `orderValidate`, `getResultData` |
| `app/Http/Controllers/StaffController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/StateController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`, `updateStatus` |
| `app/Http/Controllers/SteadfastAdminController.php` | `overview`, `parcels`, `lookup`, `operations`, `createPickup`, `createReturn`, `finance`, `payment` |
| `app/Http/Controllers/SubscriberController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/SupportTicketController.php` | `__construct`, `index`, `admin_index`, `create`, `store`, `send_support_mail_to_admin`, `send_support_reply_email_to_user`, `admin_store`, `seller_store`, `show`, `admin_show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/TaxController.php` | `__construct`, `index`, `create`, `store`, `show`, `edit`, `update`, `change_tax_status`, `destroy` |
| `app/Http/Controllers/TodaysDealController.php` | `__construct`, `index`, `update`, `search` |
| `app/Http/Controllers/TopBannerController.php` | `__construct`, `index`, `create`, `setting`, `store`, `edit`, `update`, `destroy`, `update_status` |
| `app/Http/Controllers/UnitController.php` | `__construct`, `index`, `create`, `filter`, `store`, `edit`, `update`, `destroy`, `bulk_unit_delete`, `admin_ajax_add_unit_modal`, `admin_ajax_add_unit_store` |
| `app/Http/Controllers/UpdateController.php` | `step0`, `step1`, `purchase_code`, `step2`, `step3`, `addNotificationType`, `setCategoryToProductCategory`, `setAdmnRole`, `convertSellerIntoShop`, `convertSellerIntoUser`, `convertSellerPackageIntoShop`, `convertTaxes`, `convertTrasnalations`, `convertColorsName`, `convertRatingAndSales`, `writeEnvironmentFile`, `updatePermission` |
| `app/Http/Controllers/WalletController.php` | `__construct`, `index`, `recharge`, `wallet_payment_done`, `wallet_payment_done1`, `wallet_payment_email_test`, `offline_recharge`, `offline_recharge_request`, `filter_request`, `updateApproved`, `bulk_approve` |
| `app/Http/Controllers/WarrantyController.php` | `__construct`, `index`, `filter`, `create`, `store`, `edit`, `update`, `destroy`, `bulk_warranty_delete`, `admin_ajax_add_warranty_modal`, `admin_ajax_add_warranty_store` |
| `app/Http/Controllers/WebsiteController.php` | `__construct`, `header`, `footer`, `pages`, `system_setup`, `appearance`, `logo_and_favicon`, `banners_and_sliders`, `manage_admin_panel`, `select_homepage`, `select_header`, `select_all_category_layout`, `product_details_section`, `select_footer`, `select_megamenu`, `authentication_layout_settings`, `previewHeader`, `getFileName`, `getElementTypesByElement`, `portfolio_header`, `dashboard` |
| `app/Http/Controllers/WholesaleProductController.php` | `__construct`, `all_wholesale_products`, `in_house_wholesale_products`, `seller_wholesale_products`, `wholesale_products_list_seller`, `product_create_admin`, `product_create_seller`, `product_store_admin`, `product_store_seller`, `product_edit_admin`, `product_edit_seller`, `product_update_admin`, `product_update_seller`, `product_destroy_admin`, `product_destroy_seller` |
| `app/Http/Controllers/WishlistController.php` | `index`, `create`, `store`, `remove`, `show`, `edit`, `update`, `destroy` |
| `app/Http/Controllers/ZoneController.php` | `__construct`, `index`, `create`, `store`, `edit`, `update`, `destroy` |

## Models

- `app/Models/Addon.php`
- `app/Models/Address.php`
- `app/Models/AffiliateConfig.php`
- `app/Models/AffiliateEarningDetail.php`
- `app/Models/AffiliateLog.php`
- `app/Models/AffiliateOption.php`
- `app/Models/AffiliatePayment.php`
- `app/Models/AffiliateStats.php`
- `app/Models/AffiliateUser.php`
- `app/Models/AffiliateWithdrawRequest.php`
- `app/Models/AiPrompt.php`
- `app/Models/aiUsageLogs.php`
- `app/Models/AppSettings.php`
- `app/Models/AppTranslation.php`
- `app/Models/Area.php`
- `app/Models/AreaTranslation.php`
- `app/Models/Attribute.php`
- `app/Models/AttributeCategory.php`
- `app/Models/AttributeTranslation.php`
- `app/Models/AttributeValue.php`
- `app/Models/AuctionProductBid.php`
- `app/Models/Banner.php`
- `app/Models/Blog.php`
- `app/Models/BlogCategory.php`
- `app/Models/Brand.php`
- `app/Models/BrandsExport.php`
- `app/Models/BrandsImport.php`
- `app/Models/BrandTranslation.php`
- `app/Models/BusinessSetting.php`
- `app/Models/Carrier.php`
- `app/Models/CarrierRange.php`
- `app/Models/CarrierRangePrice.php`
- `app/Models/Cart.php`
- `app/Models/CartProduct.php`
- `app/Models/CategoriesExport.php`
- `app/Models/Category.php`
- `app/Models/CategoryBulkUpload.php`
- `app/Models/CategoryTranslation.php`
- `app/Models/City.php`
- `app/Models/CityTranslation.php`
- `app/Models/ClubPoint.php`
- `app/Models/ClubPointDetail.php`
- `app/Models/Color.php`
- `app/Models/CombinedOrder.php`
- `app/Models/CommissionHistory.php`
- `app/Models/Contact.php`
- `app/Models/Conversation.php`
- `app/Models/Country.php`
- `app/Models/Coupon.php`
- `app/Models/CouponUsage.php`
- `app/Models/CourierIntegration.php`
- `app/Models/CourierOperation.php`
- `app/Models/CourierShipment.php`
- `app/Models/Currency.php`
- `app/Models/CustomAlert.php`
- `app/Models/Customer.php`
- `app/Models/CustomerPackage.php`
- `app/Models/CustomerPackagePayment.php`
- `app/Models/CustomerPackageTranslation.php`
- `app/Models/CustomerProduct.php`
- `app/Models/CustomerProductTranslation.php`
- `app/Models/CustomersImport.php`
- `app/Models/CustomLabel.php`
- `app/Models/CustomLabelTranslation.php`
- `app/Models/CustomSaleAlert.php`
- `app/Models/DeliveryBoy.php`
- `app/Models/DeliveryBoyCollection.php`
- `app/Models/DeliveryBoyPayment.php`
- `app/Models/DeliveryHistory.php`
- `app/Models/DynamicPopup.php`
- `app/Models/Element.php`
- `app/Models/ElementStyle.php`
- `app/Models/ElementTranslation.php`
- `app/Models/ElementType.php`
- `app/Models/EmailTemplate.php`
- `app/Models/ExternalSourcingOrder.php`
- `app/Models/Faq.php`
- `app/Models/FaqTranslation.php`
- `app/Models/FirebaseNotification.php`
- `app/Models/FlashDeal.php`
- `app/Models/FlashDealProduct.php`
- `app/Models/FlashDealTranslation.php`
- `app/Models/FollowSeller.php`
- `app/Models/FrequentlyBoughtProduct.php`
- `app/Models/FrequentlyBroughtProduct.php`
- `app/Models/GuestOtpVerification.php`
- `app/Models/Language.php`
- `app/Models/LastViewedProduct.php`
- `app/Models/ManualPaymentMethod.php`
- `app/Models/MeasurementPoint.php`
- `app/Models/Message.php`
- `app/Models/Note.php`
- `app/Models/NoteTranslation.php`
- `app/Models/NotificationType.php`
- `app/Models/NotificationTypeTranslation.php`
- `app/Models/OfflinePayoutMethod.php`
- `app/Models/Order.php`
- `app/Models/OrderDetail.php`
- `app/Models/OrdersExport.php`
- `app/Models/OtpConfiguration.php`
- `app/Models/Page.php`
- `app/Models/PageTranslation.php`
- `app/Models/PasswordReset.php`
- `app/Models/Payment.php`
- `app/Models/PaymentInformation.php`
- `app/Models/PaymentMethod.php`
- `app/Models/Permission.php`
- `app/Models/PickupAddress.php`
- `app/Models/PickupPoint.php`
- `app/Models/PickupPointTranslation.php`
- `app/Models/Policy.php`
- `app/Models/Preorder.php`
- `app/Models/PreorderCashondelivery.php`
- `app/Models/PreorderCommissionHistory.php`
- `app/Models/PreorderConversationMessage.php`
- `app/Models/PreorderConversationThread.php`
- `app/Models/PreorderCoupon.php`
- `app/Models/PreorderDiscount.php`
- `app/Models/PreorderDiscountPeriod.php`
- `app/Models/PreorderPrepayment.php`
- `app/Models/PreorderProduct.php`
- `app/Models/PreorderProductCategory.php`
- `app/Models/PreorderProductQuery.php`
- `app/Models/PreorderProductReview.php`
- `app/Models/PreorderProductTax.php`
- `app/Models/PreorderProductTranslation.php`
- `app/Models/PreorderRefund.php`
- `app/Models/PreorderSampleOrder.php`
- `app/Models/PreorderShipping.php`
- `app/Models/PreorderStock.php`
- `app/Models/PreorderWholesale.php`
- `app/Models/PreorderWholesalePrice.php`
- `app/Models/Product.php`
- `app/Models/ProductCategory.php`
- `app/Models/ProductQuery.php`
- `app/Models/ProductsExport.php`
- `app/Models/ProductsImport.php`
- `app/Models/ProductStock.php`
- `app/Models/ProductTax.php`
- `app/Models/ProductTranslation.php`
- `app/Models/PromotionalProduct.php`
- `app/Models/ProxyPayment.php`
- `app/Models/RedxPickupStore.php`
- `app/Models/RefundReason.php`
- `app/Models/RefundReasonTranslation.php`
- `app/Models/RefundRequest.php`
- `app/Models/RegistrationVerificationCode.php`
- `app/Models/Review.php`
- `app/Models/Role.php`
- `app/Models/RoleTranslation.php`
- `app/Models/Search.php`
- `app/Models/Seller.php`
- `app/Models/SellerAdminConversation.php`
- `app/Models/SellerAdminMessage.php`
- `app/Models/SellerAdminNotice.php`
- `app/Models/SellerAdminNoticeSeller.php`
- `app/Models/SellerAdminPromotion.php`
- `app/Models/SellerAdminPromotionParticipate.php`
- `app/Models/SellerAdminPromotionParticipateProduct.php`
- `app/Models/SellerAdminPromotionSeller.php`
- `app/Models/SellerAdminRequest.php`
- `app/Models/SellerCategory.php`
- `app/Models/SellerPackage.php`
- `app/Models/SellerPackagePayment.php`
- `app/Models/SellerPackageTranslation.php`
- `app/Models/SellerWithdrawRequest.php`
- `app/Models/ShippingBoxSize.php`
- `app/Models/ShippingLabelDownload.php`
- `app/Models/ShippingSystem.php`
- `app/Models/Shop.php`
- `app/Models/SizeChart.php`
- `app/Models/SizeChartDetail.php`
- `app/Models/Slider.php`
- `app/Models/SmsTemplate.php`
- `app/Models/Staff.php`
- `app/Models/State.php`
- `app/Models/SubCategory.php`
- `app/Models/Subscriber.php`
- `app/Models/SubSubCategory.php`
- `app/Models/Tax.php`
- `app/Models/Ticket.php`
- `app/Models/TicketReply.php`
- `app/Models/TodaysDeal.php`
- `app/Models/TopBanner.php`
- `app/Models/TopBannerTranslation.php`
- `app/Models/Transaction.php`
- `app/Models/Translation.php`
- `app/Models/Unit.php`
- `app/Models/Upload.php`
- `app/Models/User.php`
- `app/Models/UserCoupon.php`
- `app/Models/Wallet.php`
- `app/Models/Warranty.php`
- `app/Models/WarrantyTranslation.php`
- `app/Models/WholesalePrice.php`
- `app/Models/Wishlist.php`
- `app/Models/Zone.php`

## Services

- `app/Services/AiService.php`
- `app/Services/AuctionService.php`
- `app/Services/Couriers/SteadfastCourier.php`
- `app/Services/FacebookConversionService.php`
- `app/Services/FrequentlyBoughtProductService.php`
- `app/Services/FrequentlyBroughtProductService.php`
- `app/Services/KaziPlatformApiService.php`
- `app/Services/OrderService.php`
- `app/Services/OTP/Fast2sms.php`
- `app/Services/OTP/Mimo.php`
- `app/Services/OTP/Mimsms.php`
- `app/Services/OTP/Msegat.php`
- `app/Services/OTP/Nexmo.php`
- `app/Services/OTP/Sparrow.php`
- `app/Services/OTP/SslWireless.php`
- `app/Services/OTP/Twillo.php`
- `app/Services/OTP/Zender.php`
- `app/Services/ProductFlashDealService.php`
- `app/Services/ProductService.php`
- `app/Services/ProductStockService.php`
- `app/Services/ProductTaxService.php`
- `app/Services/Revoke/AppleRevoke.php`
- `app/Services/Revoke/FacebookRevoke.php`
- `app/Services/Revoke/GoogleRevoke.php`
- `app/Services/Revoke/ProviderRevoke.php`
- `app/Services/Revoke/TwitterRevoke.php`
- `app/Services/SellerHubService.php`
- `app/Services/SendSmsService.php`
- `app/Services/SocialRevoke.php`
- `app/Services/WholesaleService.php`


