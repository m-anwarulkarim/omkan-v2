import {
  BarChart3,
  Bike,
  Bot,
  Boxes,
  Building2,
  CreditCard,
  FileText,
  Gavel,
  Globe,
  Heart,
  ImageIcon,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Percent,
  Receipt,
  RefreshCcw,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  section?: string;
  href?: string;
  title: string;
  icon?: LucideIcon;
  children?: NavItem[];
}

export const panels = [
  { href: "/admin", title: "Admin", description: "Operations and platform setup", icon: LayoutDashboard },
  { href: "/seller", title: "Seller", description: "Store and order workspace", icon: Store },
  { href: "/rider", title: "Rider", description: "Delivery workspace", icon: Bike },
  { href: "/account", title: "Customer", description: "Account and orders", icon: UserRound },
];

export const adminLinks: NavItem[] = [
  { href: "/admin", title: "Dashboard", icon: LayoutDashboard },

  {
    section: "PRODUCTS",
    title: "Product Management",
    icon: Package,
    children: [
      { href: "/admin/products/home", title: "Product Home" },
      {
        title: "Products",
        children: [
          { href: "/admin/products", title: "All Products" },
          { href: "/admin/products/inhouse", title: "In House Products" },
          { href: "/admin/products/seller", title: "Seller Product" },
          { href: "/admin/products/new", title: "Add New product" },
          { href: "/admin/products/digital/new", title: "Add New Digital Product" },
        ],
      },
      {
        title: "Product Setup",
        children: [
          {
            title: "Category",
            children: [
              { href: "/admin/categories", title: "Category" },
              { href: "/admin/categories/bulk", title: "Bulk Import/Export" },
            ],
          },
          {
            title: "Brand",
            children: [
              { href: "/admin/brands", title: "All Brands" },
              { href: "/admin/brands/bulk", title: "Bulk Import/Export" },
            ],
          },
          { href: "/admin/attributes/colors", title: "Colors" },
          { href: "/admin/attributes", title: "Attribute" },
          { href: "/admin/attributes/units", title: "Unit" },
          {
            title: "Size Guide",
            children: [
              { href: "/admin/attributes/size-chart", title: "Size Chart" },
              { href: "/admin/attributes/measurement", title: "Measurement Points" },
            ],
          },
          { href: "/admin/attributes/warranty", title: "Warranty" },
          {
            title: "Notes",
            children: [{ href: "/admin/attributes/notes", title: "Note List" }],
          },
        ],
      },
      {
        title: "Product Operation",
        children: [
          { href: "/admin/reviews", title: "Product Reviews" },
          { href: "/admin/attributes/smart-bar", title: "Smart Bar" },
          { href: "/admin/attributes/labels", title: "Custom Label" },
          { href: "/admin/products/bulk", title: "Bulk Import" },
          { href: "/admin/products/export", title: "Bulk Export" },
        ],
      },
    ],
  },
  {
    title: "Auction Products",
    icon: Gavel,
    children: [
      { href: "/admin/products/auction/new", title: "Add New auction product" },
      { href: "/admin/products/auction", title: "All Auction Products" },
      { href: "/admin/products/auction/inhouse", title: "Inhouse Auction Products" },
      { href: "/admin/products/auction/seller", title: "Seller Auction Products" },
      { href: "/admin/orders/auction", title: "Auction Products Orders" },
    ],
  },
  {
    title: "Wholesale Products",
    icon: Boxes,
    children: [
      { href: "/admin/products/wholesale/new", title: "Add New Wholesale Product" },
      { href: "/admin/products/wholesale", title: "All Wholesale Products" },
      { href: "/admin/products/wholesale/inhouse", title: "In House Wholesale Products" },
      { href: "/admin/products/wholesale/seller", title: "Seller Wholesale Products" },
    ],
  },

  {
    section: "ORDERS & SALES",
    title: "Sales",
    icon: ShoppingBag,
    children: [
      { href: "/admin/orders", title: "All Orders" },
      { href: "/admin/orders/inhouse", title: "Inhouse orders" },
      { href: "/admin/orders/seller", title: "Seller Orders" },
      { href: "/admin/orders/pickup", title: "Pick-up Point Orders" },
      { href: "/admin/orders/pending", title: "Unpaid Orders" },
    ],
  },
  {
    title: "POS System",
    icon: Receipt,
    children: [
      { href: "/admin/pos", title: "POS Manager" },
      { href: "/admin/pos/config", title: "POS Configuration" },
      { href: "/admin/pos/orders", title: "POS Orders" },
      { href: "/admin/pos/products", title: "POS Products" },
    ],
  },
  {
    title: "Refunds",
    icon: RefreshCcw,
    children: [
      { href: "/admin/refunds", title: "Refund Requests" },
      { href: "/admin/refunds/disputes", title: "Dispute Refund Requests" },
      { href: "/admin/refunds/config", title: "Refund Configuration" },
      { href: "/admin/refunds/reasons", title: "Refund Reasons" },
      { href: "/admin/refunds/category", title: "Category Based Refund" },
    ],
  },
  {
    title: "Preorder",
    icon: Tag,
    children: [
      { href: "/admin/products/preorder/home", title: "Preorder Home" },
      { href: "/admin/products/preorder/new", title: "Add New Preorder products" },
      { href: "/admin/products/preorder", title: "Preorder Products" },
      {
        title: "Orders (Preorder)",
        children: [
          { href: "/admin/orders/preorder", title: "All Orders" },
          { href: "/admin/orders/preorder/inhouse", title: "Inhouse Orders" },
          { href: "/admin/orders/preorder/seller", title: "Seller Orders" },
          { href: "/admin/orders/preorder/prepayment", title: "Delayed Prepayment" },
          { href: "/admin/orders/preorder/final", title: "Delayed Final Orders" },
        ],
      },
      { href: "/admin/reports/preorder-commission", title: "Preorder Commission History" },
      { href: "/admin/products/preorder/settings", title: "Preorder Settings" },
      { href: "/admin/support/preorder-conversations", title: "Preorder Product Conversation" },
      { href: "/admin/support/preorder-queries", title: "Preorder Product Queries" },
      { href: "/admin/reviews/preorder", title: "Preorder Product Reviews" },
      { href: "/admin/products/preorder/faqs", title: "FAQs" },
      { href: "/admin/notifications/preorder", title: "Preorder Notification Types" },
    ],
  },

  {
    section: "USERS",
    title: "Customers",
    icon: Users,
    children: [
      { href: "/admin/customers", title: "Customer list" },
      { href: "/admin/customers/unverified", title: "Unverified Customers" },
      { href: "/admin/classified", title: "Classified Products" },
      { href: "/admin/classified/packages", title: "Classified Packages" },
    ],
  },
  {
    title: "Sellers",
    icon: Store,
    children: [
      { href: "/admin/sellers", title: "All Seller" },
      { href: "/admin/sellers/pending", title: "Applied Seller" },
      { href: "/admin/sellers/ratings", title: "Seller Rating & Followers" },
      { href: "/admin/sellers/payouts", title: "Payouts" },
      { href: "/admin/sellers/payout-requests", title: "Payout Requests" },
      { href: "/admin/sellers/commission", title: "Seller Commission" },
      { href: "/admin/sellers/seller-commission", title: "Seller Based Commission" },
      { href: "/admin/sellers/category-commission", title: "Category Based Commission" },
      { href: "/admin/sellers/packages", title: "Seller Packages" },
      { href: "/admin/sellers/verification-form", title: "Seller Verification Form" },
    ],
  },
  {
    title: "Delivery Boy",
    icon: Bike,
    children: [
      { href: "/admin/riders", title: "All Delivery Boy" },
      { href: "/admin/riders/new", title: "Add Delivery Boy" },
      { href: "/admin/riders/payments", title: "Payment Histories" },
      { href: "/admin/riders/collections", title: "Collected Histories" },
      { href: "/admin/riders/cancel-requests", title: "Cancel Request" },
      { href: "/admin/riders/config", title: "Configuration" },
    ],
  },

  {
    section: "MARKETING & PROMOTIONS",
    title: "Promotion & Offers",
    icon: Sparkles,
    children: [
      { href: "/admin/marketing", title: "Promotion & Offers Home" },
      { href: "/admin/marketing/promotional", title: "Promotional Product" },
      { href: "/admin/marketing/seller-promotional", title: "Seller Promotional Product" },
      { href: "/admin/marketing/flash-sales", title: "Flash Sales" },
      { href: "/admin/marketing/category-discount", title: "Category Based Discount" },
      { href: "/admin/marketing/coupon", title: "Coupon" },
    ],
  },
  {
    title: "Marketing",
    icon: Megaphone,
    children: [
      { href: "/admin/marketing/home", title: "Marketing Home" },
      { href: "/admin/marketing/popups", title: "Dynamic Pop-up" },
      { href: "/admin/marketing/custom-alert", title: "Custom Alert" },
      { href: "/admin/marketing/sale-alert", title: "Custom Sell Alert" },
      { href: "/admin/notifications/email-templates", title: "Email Templates" },
      {
        title: "Blog System",
        children: [
          { href: "/admin/blogs", title: "All Blog Posts" },
          { href: "/admin/blogs/categories", title: "Categories" },
        ],
      },
      { href: "/admin/marketing/newsletters", title: "Newsletters" },
      {
        title: "Notification",
        children: [
          { href: "/admin/notifications/types", title: "Notification Types" },
          { href: "/admin/notifications/custom", title: "Custom Notification" },
          { href: "/admin/notifications/history", title: "Custom Notification History" },
          { href: "/admin/notifications", title: "Settings" },
        ],
      },
      { href: "/admin/otp-sms/bulk-sms", title: "Bulk SMS" },
      { href: "/admin/marketing/subscribers", title: "Subscribers" },
      { href: "/admin/marketing/visitors", title: "Custom Visitors" },
    ],
  },
  {
    title: "Marketing Analytics",
    icon: BarChart3,
    children: [
      { href: "/admin/marketing/analytics", title: "Marketing Analytics Home" },
      { href: "/admin/marketing/ga4", title: "Google Analytics (GA4)" },
      { href: "/admin/reports/ga4", title: "Google Analytics Reports" },
      { href: "/admin/marketing/gtm", title: "Google TAG Manager" },
      { href: "/admin/marketing/meta-pixel", title: "Meta Pixel" },
      { href: "/admin/marketing/meta-capi", title: "Meta Conversion API" },
      {
        title: "Google Marchant Center",
        children: [
          { href: "/admin/marketing/gmc-config", title: "Configuration" },
          { href: "/admin/marketing/feeds", title: "Generate Feed" },
        ],
      },
      {
        title: "Facebook Catalogue",
        children: [
          { href: "/admin/marketing/fb-config", title: "Configuration" },
          { href: "/admin/marketing/fb-feed", title: "Generate Feed" },
        ],
      },
      { href: "/admin/website/custom-script", title: "Custom Script" },
      { href: "/admin/system/sitemap", title: "Sitemap Generator" },
      { href: "/admin/website/seo", title: "Global SEO" },
    ],
  },
  {
    title: "Affiliate System",
    icon: UserCheck,
    children: [
      { href: "/admin/affiliate/form", title: "Affiliate Registration Form" },
      { href: "/admin/affiliate", title: "Affiliate Configurations" },
      { href: "/admin/affiliate/users", title: "Affiliate Users" },
      { href: "/admin/affiliate/referrals", title: "Referral Users" },
      { href: "/admin/affiliate/withdraws", title: "Affiliate Withdraw Requests" },
      { href: "/admin/affiliate/logs", title: "Affiliate Logs" },
    ],
  },
  {
    title: "Club Point System",
    icon: Sparkles,
    children: [
      { href: "/admin/club-points", title: "Club Point Configurations" },
      { href: "/admin/club-points/products", title: "Set Product Point" },
      { href: "/admin/club-points/users", title: "User Points" },
    ],
  },

  {
    section: "REPORT",
    title: "Report Center",
    icon: BarChart3,
    children: [
      { href: "/admin/reports", title: "Earning Report" },
      { href: "/admin/reports/inhouse-sale", title: "In House Product Sale" },
      { href: "/admin/reports/seller-sale", title: "Seller Products Sale" },
      { href: "/admin/reports/stock", title: "Products Stock" },
      { href: "/admin/reports/wishlist", title: "Products wishlist" },
      { href: "/admin/reports/searches", title: "User Searches" },
      { href: "/admin/reports/commission", title: "Commission History" },
      { href: "/admin/reports/wallet", title: "Wallet Recharge History" },
    ],
  },

  {
    section: "CONTENT & DESIGN",
    title: "Design Studio",
    icon: Globe,
    children: [
      { href: "/admin/website", title: "Design Studio Home" },
      { href: "/admin/website/select-homepage", title: "Select Homepage" },
      { href: "/admin/website/homepage-settings", title: "Homepage Settings" },
      { href: "/admin/website/fonts", title: "Font Family" },
      { href: "/admin/website/auth-layout", title: "Authentication Layout & Settings" },
      { href: "/admin/website/select-header", title: "Select Header" },
      { href: "/admin/website/header-settings", title: "Header Settings" },
      {
        title: "Top Bar",
        children: [
          { href: "/admin/website/top-bar", title: "Top Bar List" },
          { href: "/admin/website/top-bar-settings", title: "Top Bar Settings" },
        ],
      },
      { href: "/admin/website/all-category-layout", title: "All Category Layout" },
      { href: "/admin/website/product-details", title: "Product Details" },
      { href: "/admin/website/select-footer", title: "Select Footer" },
      { href: "/admin/website/footer-settings", title: "Footer Settings" },
      { href: "/admin/website/pages", title: "Pages" },
      { href: "/admin/website/system-setup", title: "System Setup" },
      { href: "/admin/website/appearance", title: "Appearance" },
      { href: "/admin/website/logo", title: "Logo & Favicon" },
      { href: "/admin/website/banners", title: "Banners & Sliders" },
      {
        title: "Element",
        children: [{ href: "/admin/website/elements", title: "All Elements" }],
      },
    ],
  },
  {
    title: "AI Studio",
    icon: Bot,
    children: [
      { href: "/admin/ai/product", title: "Add/Edit Product With AI" },
      { href: "/admin/ai/prompts", title: "Prompt Templates" },
      { href: "/admin/ai/usage", title: "Token Usage" },
      { href: "/admin/ai", title: "AI Configuration" },
    ],
  },
  { href: "/admin/media", title: "Uploaded Files", icon: ImageIcon },

  {
    section: "COMMUNICATION",
    title: "Support & Communication",
    icon: MessageSquare,
    children: [
      { href: "/admin/support", title: "Ticket" },
      { href: "/admin/support/conversations", title: "Product Conversations" },
      { href: "/admin/support/queries", title: "Product Queries" },
      { href: "/admin/seller-hub", title: "Seller Requests" },
      { href: "/admin/support/contacts", title: "Contacts" },
    ],
  },

  {
    section: "INTEGRATIONS",
    title: "Payment Gateways",
    icon: CreditCard,
    children: [
      { href: "/admin/payments", title: "Payment Methods" },
      { href: "/admin/payments/cybersource", title: "Cybersource Payment Gateway" },
      { href: "/admin/payments/asian", title: "Asian Payment Gateway" },
      { href: "/admin/payments/african", title: "African Payment Gateway" },
      {
        title: "Offline Payment System",
        children: [
          { href: "/admin/payments/manual", title: "Manual Payment Methods" },
          { href: "/admin/payments/offline-orders", title: "Offline Payment Orders" },
          { href: "/admin/payments/offline-wallet", title: "Offline Wallet Recharge" },
          { href: "/admin/payments/offline-customer-pkg", title: "Offline Customer Package Payments" },
          { href: "/admin/payments/offline-seller-pkg", title: "Offline Seller Package Payments" },
          { href: "/admin/payments/offline-payouts", title: "Offline Payout Methods" },
        ],
      },
      { href: "/admin/payments/knet", title: "Knet Payment Gateway" },
      { href: "/admin/payments/uddoktapay", title: "Uddoktapay" },
    ],
  },
  {
    title: "OTP System",
    icon: ShieldCheck,
    children: [
      { href: "/admin/otp-sms", title: "OTP System Settings" },
      { href: "/admin/otp-sms/config", title: "OTP Configurations" },
      { href: "/admin/otp-sms/templates", title: "SMS Templates" },
    ],
  },
  {
    title: "GST System",
    icon: Percent,
    children: [
      { href: "/admin/taxes", title: "Unverified Sellers" },
      { href: "/admin/taxes/hsn", title: "HSN Assign" },
      { href: "/admin/taxes/wholesale", title: "Wholesale Products" },
      { href: "/admin/taxes/preorder", title: "Preorder Products" },
      { href: "/admin/taxes/auction", title: "Auction Products" },
    ],
  },
  {
    title: "Shipping System",
    icon: Truck,
    children: [
      { href: "/admin/couriers/shiprocket", title: "Shiprocket" },
      { href: "/admin/couriers/steadfast", title: "Steadfast" },
      { href: "/admin/couriers/pathao", title: "Pathao" },
      {
        title: "Redx",
        children: [
          { href: "/admin/couriers/redx", title: "Redx Configuration" },
          { href: "/admin/couriers/redx/store", title: "Redx Pickup Store" },
        ],
      },
    ],
  },

  {
    section: "SETTINGS",
    title: "Setup & Configurations",
    icon: Settings2,
    children: [
      { href: "/admin/setup", title: "Business Settings" },
      { href: "/admin/modules", title: "Features activation" },
      { href: "/admin/setup/languages", title: "Languages" },
      { href: "/admin/setup/currency", title: "Currency" },
      { href: "/admin/setup/smtp", title: "SMTP Settings" },
      { href: "/admin/setup/filesystem", title: "File System & Cache Configuration" },
      { href: "/admin/setup/social-login", title: "Social media Logins" },
      {
        title: "Facebook",
        children: [
          { href: "/admin/setup/whatsapp", title: "WhatsApp Chat" },
          { href: "/admin/setup/fb-comment", title: "Facebook Comment" },
        ],
      },
      {
        title: "Google",
        children: [
          { href: "/admin/setup/recaptcha", title: "Google reCAPTCHA" },
          { href: "/admin/setup/gmap", title: "Google Map" },
          { href: "/admin/setup/firebase", title: "Google Firebase" },
        ],
      },
      {
        title: "Shipping",
        children: [
          { href: "/admin/shipping", title: "Select Shipping Method" },
          { href: "/admin/shipping/config", title: "Shipping Configuration" },
          { href: "/admin/shipping/countries", title: "Shipping Countries" },
          { href: "/admin/shipping/states", title: "Shipping States" },
          { href: "/admin/shipping/cities", title: "Shipping Cities" },
          { href: "/admin/shipping/areas", title: "Shipping Areas" },
          { href: "/admin/shipping/zones", title: "Shipping Zones" },
          { href: "/admin/shipping/carrier", title: "Shipping Carrier" },
          { href: "/admin/shipping/pickup", title: "Pickup Addresses" },
          { href: "/admin/shipping/box-size", title: "Shipping Box Size Configuration" },
        ],
      },
    ],
  },
  {
    title: "Staffs",
    icon: Building2,
    children: [
      { href: "/admin/staff", title: "All staffs" },
      { href: "/admin/staff/permissions", title: "Staff permissions" },
    ],
  },
  {
    title: "System",
    icon: ShieldCheck,
    children: [
      { href: "/admin/system", title: "Update & Audit Logs" },
      { href: "/admin/system/server", title: "Server status" },
    ],
  },
  { href: "/admin/modules/addons", title: "Addon Manager", icon: Boxes },
  {
    title: "Landing Page Setup",
    icon: FileText,
    children: [
      { href: "/admin/website/landing-header", title: "Header Nav" },
      { href: "/admin/website/landing-page", title: "Landing Page" },
      { href: "/admin/website/landing-footer", title: "Footer Settings" },
    ],
  },
  {
    title: "Customization",
    icon: Sparkles,
    children: [
      { href: "/admin/couriers", title: "Courier Management" },
      { href: "/admin/shipping-labels", title: "Shipping Labels" },
      { href: "/admin/sourcing", title: "Kazi Platform API" },
      { href: "/admin/sourcing/orders", title: "Sourcing Orders" },
    ],
  },
];

export const sellerLinks: NavItem[] = [
  { href: "/seller", title: "Dashboard", icon: LayoutDashboard },

  {
    section: "PRODUCTS",
    title: "Product Management",
    icon: Package,
    children: [
      {
        title: "Products",
        children: [
          { href: "/seller/products", title: "All Products" },
          { href: "/seller/products/new", title: "Add New Product" },
          { href: "/seller/products/digital/new", title: "Add New Digital Product" },
        ],
      },
      {
        title: "Product Setup",
        children: [
          {
            title: "Notes",
            children: [
              { href: "/seller/notes/new", title: "Add New Note" },
              { href: "/seller/notes", title: "Note List" },
            ],
          },
          { href: "/seller/size-charts", title: "Size Chart" },
        ],
      },
      {
        title: "Product Operation",
        children: [
          { href: "/seller/products/bulk-upload", title: "Product Bulk Upload" },
          { href: "/seller/reviews", title: "Product Reviews" },
          { href: "/seller/custom-labels", title: "Custom Label" },
        ],
      },
    ],
  },
  {
    title: "Auction Products",
    icon: Gavel,
    children: [
      { href: "/seller/auctions/new", title: "Add New Auction Product" },
      { href: "/seller/auctions", title: "All Auction Products" },
      { href: "/seller/auctions/orders", title: "Auction Product Orders" },
    ],
  },
  {
    title: "Wholesale Products",
    icon: Boxes,
    children: [
      { href: "/seller/wholesale/new", title: "Add New Wholesale Product" },
      { href: "/seller/wholesale", title: "All Wholesale Products" },
    ],
  },

  {
    section: "ORDERS & SALES",
    title: "Sales",
    icon: ShoppingBag,
    children: [{ href: "/seller/orders", title: "Orders" }],
  },
  {
    title: "POS System",
    icon: CreditCard,
    children: [
      { href: "/seller/pos", title: "POS Manager" },
      { href: "/seller/pos/config", title: "POS Configuration" },
      { href: "/seller/pos/orders", title: "POS Orders" },
      { href: "/seller/pos/products", title: "POS Products" },
    ],
  },
  {
    title: "Refunds",
    icon: RefreshCcw,
    children: [
      { href: "/seller/refunds", title: "Received Refund Request" },
      { href: "/seller/refunds/config", title: "Refund Configuration" },
    ],
  },
  {
    title: "Preorder",
    icon: Tag,
    children: [
      { href: "/seller/preorder", title: "Preorder Home" },
      { href: "/seller/preorder/new", title: "Add New Preorder Product" },
      { href: "/seller/preorder/products", title: "Preorder Products" },
      {
        title: "Orders (Preorder)",
        children: [
          { href: "/seller/preorder/orders", title: "All Orders" },
          { href: "/seller/preorder/orders/delayed-prepayment", title: "Delayed Prepayment Orders" },
          { href: "/seller/preorder/orders/delayed-final", title: "Delayed Final Orders" },
        ],
      },
      { href: "/seller/preorder/settings", title: "Preorder Settings" },
      { href: "/seller/preorder/commission", title: "Preorder Commission History" },
      { href: "/seller/preorder/conversations", title: "Product Conversations" },
      { href: "/seller/preorder/queries", title: "Product Queries" },
      { href: "/seller/preorder/reviews", title: "Product Reviews" },
    ],
  },

  { section: "FINANCE", href: "/seller/payouts", title: "Money Withdraw", icon: Wallet },
  { href: "/seller/payments", title: "Payment History", icon: Receipt },
  { href: "/seller/commissions", title: "Commission", icon: Percent },

  {
    section: "COMMUNICATION",
    title: "Support & Communication",
    icon: MessageSquare,
    children: [
      { href: "/seller/conversations", title: "Conversations" },
      { href: "/seller/queries", title: "Product Queries" },
      { href: "/seller/support", title: "Support Ticket" },
    ],
  },

  {
    section: "MARKETING & PROMOTIONS",
    title: "Promotion & Offers",
    icon: Megaphone,
    children: [
      { href: "/seller/promotions", title: "Promotional Product" },
      { href: "/seller/category-discounts", title: "Category Wise Discount" },
      { href: "/seller/coupons", title: "Coupon" },
    ],
  },

  { section: "CONTENT & DESIGN", href: "/seller/shop-design", title: "Shop Design", icon: Sparkles },
  { href: "/seller/media", title: "Uploaded Files", icon: ImageIcon },

  { section: "SETTINGS", href: "/seller/settings", title: "Shop Settings", icon: Settings2 },
  {
    title: "Package",
    icon: ShieldCheck,
    children: [
      { href: "/seller/packages", title: "Packages" },
      { href: "/seller/packages/history", title: "Purchase Packages" },
    ],
  },
  {
    title: "GST System",
    icon: FileText,
    children: [
      { href: "/seller/gst", title: "HSN Assign" },
      { href: "/seller/gst/wholesale", title: "Wholesale Products" },
      { href: "/seller/gst/preorder", title: "Preorder Products" },
      { href: "/seller/gst/auction", title: "Auction Products" },
    ],
  },
];

export const riderLinks: NavItem[] = [
  { href: "/rider", title: "Dashboard", icon: LayoutDashboard },

  { section: "DELIVERIES", href: "/rider/assigned", title: "Assigned Delivery", icon: Truck },
  { href: "/rider/picked-up", title: "Picked Up Delivery", icon: Package },
  { href: "/rider/on-the-way", title: "On The Way Delivery", icon: Bike },
  { href: "/rider/pending", title: "Pending Delivery", icon: Boxes },
  { href: "/rider/completed", title: "Completed Delivery", icon: ShieldCheck },
  { href: "/rider/cancelled", title: "Cancelled Delivery", icon: RefreshCcw },
  { href: "/rider/cancel-requests", title: "Request to Cancel", icon: FileText },

  { section: "FINANCE", href: "/rider/collections", title: "Total Collection", icon: Receipt },
  { href: "/rider/earnings", title: "Earnings", icon: Wallet },

  { section: "ACCOUNT", href: "/rider/profile", title: "Manage Profile", icon: UserCheck },
];

export const customerLinks: NavItem[] = [
  { href: "/account", title: "Dashboard", icon: LayoutDashboard },

  { section: "ORDERS & PURCHASES", href: "/account/orders", title: "Purchase History", icon: ShoppingBag },
  {
    title: "Preorder",
    icon: Tag,
    children: [
      { href: "/account/preorder", title: "Preorder List" },
      { href: "/account/preorder/conversations", title: "Preorder Conversations" },
    ],
  },
  { href: "/account/downloads", title: "Downloads", icon: FileText },
  { href: "/account/refunds", title: "Refund Requests", icon: RefreshCcw },

  { section: "SHOPPING", href: "/account/wishlist", title: "Wishlist", icon: Heart },
  { href: "/compare", title: "Compare", icon: Boxes },
  { href: "/account/followed-sellers", title: "Followed Sellers", icon: Store },
  { href: "/account/classified", title: "Classified Products", icon: Package },
  {
    title: "Auction",
    icon: Gavel,
    children: [
      { href: "/account/auctions/bids", title: "Bidded Products" },
      { href: "/account/auctions/history", title: "Purchase History" },
    ],
  },
  { href: "/account/conversations", title: "Conversations", icon: MessageSquare },

  { section: "WALLET & REWARDS", href: "/account/wallet", title: "My Wallet", icon: Wallet },
  { href: "/account/club-points", title: "Earning Points", icon: Sparkles },
  {
    title: "Affiliate",
    icon: Percent,
    children: [
      { href: "/account/affiliate", title: "Affiliate System" },
      { href: "/account/affiliate/payments", title: "Payment History" },
      { href: "/account/affiliate/withdraws", title: "Withdraw request history" },
    ],
  },

  { section: "SUPPORT & ACCOUNT", href: "/account/tickets", title: "Support Ticket", icon: MessageSquare },
  { href: "/account/profile", title: "Manage Profile", icon: UserRound },
  { href: "/account/delete", title: "Delete My Account", icon: ShieldCheck },
];
