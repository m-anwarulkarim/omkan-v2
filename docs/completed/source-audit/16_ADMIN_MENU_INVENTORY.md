# Live sidebar label inventory

Checked: 2026-12-24 against the matching deployed `install` source commit. Labels are statically extracted from `translate("...")` and `translate('...')` calls in sidebar Blade files. They include conditional and hidden branches; **a label here is not proof the menu is visible or functional for a production account**. Dynamic labels, CSS/HTML-only text and addon-injected menus may not be captured.

Use this as the exact wording checklist during authenticated UI review. For each label, capture the live URL, module/setting gate, role permission, source controller/view, target v2 route and an acceptance test. Keep related submenus together; do not create one v2 page per label.

The companion [sidebar link inventory](./22_LIVE_MENU_LINKS.md) records each translated anchor's source line and literal `href`, including duplicate labels that point to different actions. That inventory is also static and does not prove a conditional menu is visible to a given role.

## Admin (263 unique static labels)

Source: `../../install/resources/views/backend/inc/admin_sidenav.blade.php`

| Label | Label | Label | Label |
| --- | --- | --- | --- |
| `Add Delivery Boy` | `Add New auction product` | `Add New Digital Product` | `Add New Preorder products` |
| `Add New product` | `Add New Wholesale Product` | `Add/Edit Product With AI` | `Addon Manager` |
| `Affiliate Configurations` | `Affiliate Logs` | `Affiliate Registration Form` | `Affiliate System` |
| `Affiliate Users` | `Affiliate Withdraw Requests` | `African Payment Gateway` | `AI Configuration` |
| `AI Studio` | `All Auction Products` | `All Blog Posts` | `All Brands` |
| `All Category Layout` | `All Delivery Boy` | `All Elements` | `All Orders` |
| `All Products` | `All Seller` | `All staffs` | `All Wholesale Products` |
| `Appearance` | `Applied Seller` | `Asian Payment Gateway` | `Attribute` |
| `Auction Products` | `Auction Products Orders` | `Authentication Layout & Settings` | `Banners & Sliders` |
| `Blog System` | `Brand` | `Bulk Export` | `Bulk Import` |
| `Bulk Import/Export` | `Bulk SMS` | `Business Settings` | `Cancel Request` |
| `Categories` | `Category` | `Category Based Commission` | `Category Based Discount` |
| `Category Based Refund` | `Classified Packages` | `Classified Products` | `Club Point Configurations` |
| `Club Point System` | `Collected Histories` | `Colors` | `Commission History` |
| `Communication` | `Configuration` | `Contacts` | `Content & Design` |
| `Coupon` | `Courier Management` | `Currency` | `Custom Alert` |
| `Custom Label` | `Custom Notification` | `Custom Notification History` | `Custom Script` |
| `Custom Sell Alert` | `Custom Visitors` | `Customer list` | `Customers` |
| `Customization` | `Cybersource Payment Gateway` | `Dashboard` | `Delayed Final Orders` |
| `Delayed Prepayment` | `Delivery Boy` | `Design Studio` | `Design Studio Home` |
| `Dispute Refund Requests` | `Dynamic Pop-up` | `Earning Report` | `Element` |
| `Email Templates` | `Facebook` | `Facebook Catalogue` | `Facebook Comment` |
| `FAQs` | `Features activation` | `File System & Cache Configuration` | `Flash Sales` |
| `Font Family` | `Footer Settings` | `Generate Feed` | `Global SEO` |
| `Google` | `Google Analytics (GA4)` | `Google Analytics Reports` | `Google Firebase` |
| `Google Map` | `Google Marchant Center` | `Google reCAPTCHA` | `Google TAG Manager` |
| `GST System` | `Header Nav` | `Header Settings` | `Homepage Settings` |
| `HSN Assign` | `In House Product Sale` | `In House Products` | `In House Wholesale Products` |
| `Inhouse Auction Products` | `Inhouse orders` | `Inhouse Orders` | `Integrations` |
| `Kazi Platform API` | `Knet Payment Gateway` | `Landing Page` | `Landing Page Setup` |
| `Languages` | `Logo & Favicon` | `Manual Payment Methods` | `Marketing` |
| `Marketing & Promotions` | `Marketing Analytics` | `Marketing Analytics Home` | `Marketing Home` |
| `Measurement Points` | `Meta Conversion API` | `Meta Pixel` | `Newsletters` |
| `Note List` | `Notes` | `Notification` | `Notification Types` |
| `Offline Customer Package Payments` | `Offline Payment Orders` | `Offline Payment System` | `Offline Payout Methods` |
| `Offline Seller Package Payments` | `Offline Wallet Recharge` | `Orders (Preorder)` | `Orders & Sales` |
| `OTP Configurations` | `OTP System` | `OTP System Settings` | `Pages` |
| `Pathao` | `Payment Gateways` | `Payment Histories` | `Payment Methods` |
| `Payout Requests` | `Payouts` | `Pick-up Point Orders` | `Pickup Addresses` |
| `POS Configuration` | `POS Manager` | `POS Orders` | `POS Products` |
| `POS System` | `Preorder` | `Preorder Commission History` | `Preorder Home` |
| `Preorder Notification Types` | `Preorder Product Conversation` | `Preorder Product Queries` | `Preorder Product Reviews` |
| `Preorder Products` | `Preorder Settings` | `Product Conversations` | `Product Details` |
| `Product Home` | `Product Management` | `Product Operation` | `Product Queries` |
| `Product Reviews` | `Product Setup` | `Products` | `Products Stock` |
| `Products wishlist` | `Promotion & Offers` | `Promotion & Offers Home` | `Promotional Product` |
| `Prompt Templates` | `Redx` | `Redx Configuration` | `Redx Pickup Store` |
| `Referral Users` | `Refund Configuration` | `Refund Reasons` | `Refund Requests` |
| `Refunds` | `Report` | `Report Center` | `Sales` |
| `Search in menu` | `Select Footer` | `Select Header` | `Select Homepage` |
| `Select Shipping Method` | `Seller Auction Products` | `Seller Based Commission` | `Seller Commission` |
| `Seller Orders` | `Seller Packages` | `Seller Product` | `Seller Products Sale` |
| `Seller Promotional Product` | `Seller Rating & Followers` | `Seller Requests` | `Seller Verification Form` |
| `Seller Wholesale Products` | `Sellers` | `Server status` | `Set Product Point` |
| `Settings` | `Setup & Configurations` | `Shipping` | `Shipping Areas` |
| `Shipping Box Size Configuration` | `Shipping Carrier` | `Shipping Cities` | `Shipping Configuration` |
| `Shipping Countries` | `Shipping States` | `Shipping System` | `Shipping Zones` |
| `Shiprocket` | `Sitemap Generator` | `Size Chart` | `Size Guide` |
| `Smart Bar` | `SMS Templates` | `SMTP Settings` | `Social media Logins` |
| `Sourcing Orders` | `Staff permissions` | `Staffs` | `Steadfast` |
| `Subscribers` | `Support & Communication` | `System` | `System Setup` |
| `Ticket` | `Token Usage` | `Top Bar` | `Top Bar List` |
| `Top Bar Settings` | `Uddoktapay` | `Unit` | `Unpaid Orders` |
| `Unverified Customers` | `Unverified Sellers` | `Update` | `Uploaded Files` |
| `User Points` | `User Searches` | `Users` | `Wallet Recharge History` |
| `Warranty` | `WhatsApp Chat` | `Wholesale Products` |  |

## Seller (69 unique static labels)

Source: `../../install/resources/views/seller/inc/seller_sidenav.blade.php`

| Label | Label | Label | Label |
| --- | --- | --- | --- |
| `Add New Auction Product` | `Add New Digital Product` | `Add New Note` | `Add New Preorder Product` |
| `Add New Product` | `Add New Wholesale Product` | `All Auction Products` | `All Orders` |
| `All Products` | `All Wholesale Products` | `Auction Product Orders` | `Auction Products` |
| `Category Wise Discount` | `Commission` | `Communication` | `Content & Design` |
| `Conversations` | `Coupon` | `Custom Label` | `Dashboard` |
| `Delayed Final Orders` | `Delayed Prepayment Orders` | `Finance` | `GST System` |
| `HSN Assign` | `Marketing & Promotions` | `Money Withdraw` | `Note List` |
| `Notes` | `Orders` | `Orders (Preorder)` | `Orders & Sales` |
| `Package` | `Packages` | `Payment History` | `POS Configuration` |
| `POS Manager` | `POS Orders` | `POS Products` | `POS System` |
| `Preorder` | `Preorder Commission History` | `Preorder Home` | `Preorder Products` |
| `Preorder Settings` | `Product Bulk Upload` | `Product Conversations` | `Product Management` |
| `Product Operation` | `Product Queries` | `Product Reviews` | `Product Setup` |
| `Products` | `Promotion & Offers` | `Promotional Product` | `Purchase Packages` |
| `Received Refund Request` | `Refund Configuration` | `Refunds` | `Sales` |
| `Search in menu` | `Settings` | `Shop Design` | `Shop Settings` |
| `Size Chart` | `Support & Communication` | `Support Ticket` | `Uploaded Files` |
| `Wholesale Products` |  |  |  |

## Rider (12 unique static labels)

Source: `../../install/resources/views/delivery_boys/inc/delivery_boy_sidenav.blade.php`

| Label | Label | Label | Label |
| --- | --- | --- | --- |
| `Assigned Delivery` | `Cancelled Delivery` | `Completed Delivery` | `Dashboard` |
| `Earnings` | `Manage Profile` | `On The Way Delivery` | `Pending Delivery` |
| `Picked Up Delivery` | `Request to Cancel` | `Sign Out` | `Total Collection` |

## Customer (25 unique static labels)

Source: `../../install/resources/views/frontend/inc/user_side_nav.blade.php`

| Label | Label | Label | Label |
| --- | --- | --- | --- |
| `Affiliate` | `Affiliate System` | `Auction` | `Bidded Products` |
| `Classified Products` | `Compare` | `Conversations` | `Dashboard` |
| `Delete My Account` | `Downloads` | `Earning Points` | `Followed Sellers` |
| `Manage Profile` | `My Wallet` | `New` | `Payment History` |
| `Preorder` | `Preorder Conversations` | `Preorder List` | `Purchase History` |
| `Refund Requests` | `Sign Out` | `Support Ticket` | `Wishlist` |
| `Withdraw request history` |  |  |  |

## Follow-up mapping

- Target admin groups: [05_ADMIN_PANEL.md](../../plans/05_ADMIN_PANEL.md); current gaps: [08_ADMIN_LIVE_PARITY.md](./08_ADMIN_LIVE_PARITY.md).
- Seller and rider flows: [06_SELLER_PANEL.md](../../plans/06_SELLER_PANEL.md), [07_RIDER_PANEL.md](../../plans/07_RIDER_PANEL.md).
- Store/account routes and UI states: [04_FRONTEND_STORE.md](../../plans/04_FRONTEND_STORE.md), [15_FRONTEND_PARITY.md](./15_FRONTEND_PARITY.md).

