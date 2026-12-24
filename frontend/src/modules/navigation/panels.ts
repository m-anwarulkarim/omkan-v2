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
      { href: "/admin/products?tab=home", title: "Product Home" },
      {
        title: "Products",
        children: [
          { href: "/admin/products", title: "All Products" },
          { href: "/admin/products?scope=inhouse", title: "In House Products" },
          { href: "/admin/products?scope=seller", title: "Seller Product" },
          { href: "/admin/products?action=new", title: "Add New product" },
          { href: "/admin/products?type=digital&action=new", title: "Add New Digital Product" },
        ],
      },
      {
        title: "Product Setup",
        children: [
          {
            title: "Category",
            children: [
              { href: "/admin/categories", title: "Category" },
              { href: "/admin/categories?tab=bulk", title: "Bulk Import/Export" },
            ],
          },
          {
            title: "Brand",
            children: [
              { href: "/admin/brands", title: "All Brands" },
              { href: "/admin/brands?tab=bulk", title: "Bulk Import/Export" },
            ],
          },
          { href: "/admin/attributes?tab=colors", title: "Colors" },
          { href: "/admin/attributes", title: "Attribute" },
          { href: "/admin/attributes?tab=units", title: "Unit" },
          {
            title: "Size Guide",
            children: [
              { href: "/admin/attributes?tab=size-chart", title: "Size Chart" },
              { href: "/admin/attributes?tab=measurement", title: "Measurement Points" },
            ],
          },
          { href: "/admin/attributes?tab=warranty", title: "Warranty" },
          {
            title: "Notes",
            children: [{ href: "/admin/attributes?tab=notes", title: "Note List" }],
          },
        ],
      },
      {
        title: "Product Operation",
        children: [
          { href: "/admin/reviews", title: "Product Reviews" },
          { href: "/admin/attributes?tab=smart-bar", title: "Smart Bar" },
          { href: "/admin/attributes?tab=labels", title: "Custom Label" },
          { href: "/admin/products?tab=bulk", title: "Bulk Import" },
          { href: "/admin/products?tab=export", title: "Bulk Export" },
        ],
      },
    ],
  },
  {
    title: "Auction Products",
    icon: Gavel,
    children: [
      { href: "/admin/products?type=auction&action=new", title: "Add New auction product" },
      { href: "/admin/products?type=auction", title: "All Auction Products" },
      { href: "/admin/products?type=auction&scope=inhouse", title: "Inhouse Auction Products" },
      { href: "/admin/products?type=auction&scope=seller", title: "Seller Auction Products" },
      { href: "/admin/orders?type=auction", title: "Auction Products Orders" },
    ],
  },
  {
    title: "Wholesale Products",
    icon: Boxes,
    children: [
      { href: "/admin/products?type=wholesale&action=new", title: "Add New Wholesale Product" },
      { href: "/admin/products?type=wholesale", title: "All Wholesale Products" },
      { href: "/admin/products?type=wholesale&scope=inhouse", title: "In House Wholesale Products" },
      { href: "/admin/products?type=wholesale&scope=seller", title: "Seller Wholesale Products" },
    ],
  },

  {
    section: "ORDERS & SALES",
    title: "Sales",
    icon: ShoppingBag,
    children: [
      { href: "/admin/orders", title: "All Orders" },
      { href: "/admin/orders?scope=inhouse", title: "Inhouse orders" },
      { href: "/admin/orders?scope=seller", title: "Seller Orders" },
      { href: "/admin/orders?scope=pickup", title: "Pick-up Point Orders" },
      { href: "/admin/orders?status=pending", title: "Unpaid Orders" },
    ],
  },
  {
    title: "POS System",
    icon: Receipt,
    children: [
      { href: "/admin/pos", title: "POS Manager" },
      { href: "/admin/pos?tab=config", title: "POS Configuration" },
      { href: "/admin/pos?tab=orders", title: "POS Orders" },
      { href: "/admin/pos?tab=products", title: "POS Products" },
    ],
  },
  {
    title: "Refunds",
    icon: RefreshCcw,
    children: [
      { href: "/admin/refunds", title: "Refund Requests" },
      { href: "/admin/refunds?tab=disputes", title: "Dispute Refund Requests" },
      { href: "/admin/refunds?tab=config", title: "Refund Configuration" },
      { href: "/admin/refunds?tab=reasons", title: "Refund Reasons" },
      { href: "/admin/refunds?tab=category", title: "Category Based Refund" },
    ],
  },
  {
    title: "Preorder",
    icon: Tag,
    children: [
      { href: "/admin/products?type=preorder&tab=home", title: "Preorder Home" },
      { href: "/admin/products?type=preorder&action=new", title: "Add New Preorder products" },
      { href: "/admin/products?type=preorder", title: "Preorder Products" },
      {
        title: "Orders (Preorder)",
        children: [
          { href: "/admin/orders?type=preorder", title: "All Orders" },
          { href: "/admin/orders?type=preorder&scope=inhouse", title: "Inhouse Orders" },
          { href: "/admin/orders?type=preorder&scope=seller", title: "Seller Orders" },
          { href: "/admin/orders?type=preorder&stage=prepayment", title: "Delayed Prepayment" },
          { href: "/admin/orders?type=preorder&stage=final", title: "Delayed Final Orders" },
        ],
      },
      { href: "/admin/reports?tab=preorder-commission", title: "Preorder Commission History" },
      { href: "/admin/products?type=preorder&tab=settings", title: "Preorder Settings" },
      { href: "/admin/support?tab=preorder-conversations", title: "Preorder Product Conversation" },
      { href: "/admin/support?tab=preorder-queries", title: "Preorder Product Queries" },
      { href: "/admin/reviews?type=preorder", title: "Preorder Product Reviews" },
      { href: "/admin/products?type=preorder&tab=faqs", title: "FAQs" },
      { href: "/admin/notifications?type=preorder", title: "Preorder Notification Types" },
    ],
  },

  {
    section: "USERS",
    title: "Customers",
    icon: Users,
    children: [
      { href: "/admin/customers", title: "Customer list" },
      { href: "/admin/customers?status=unverified", title: "Unverified Customers" },
      { href: "/admin/classified", title: "Classified Products" },
      { href: "/admin/classified?tab=packages", title: "Classified Packages" },
    ],
  },
  {
    title: "Sellers",
    icon: Store,
    children: [
      { href: "/admin/sellers", title: "All Seller" },
      { href: "/admin/sellers?status=pending", title: "Applied Seller" },
      { href: "/admin/sellers?tab=ratings", title: "Seller Rating & Followers" },
      { href: "/admin/sellers?tab=payouts", title: "Payouts" },
      { href: "/admin/sellers?tab=payout-requests", title: "Payout Requests" },
      { href: "/admin/sellers?tab=commission", title: "Seller Commission" },
      { href: "/admin/sellers?tab=seller-commission", title: "Seller Based Commission" },
      { href: "/admin/sellers?tab=category-commission", title: "Category Based Commission" },
      { href: "/admin/sellers?tab=packages", title: "Seller Packages" },
      { href: "/admin/sellers?tab=verification-form", title: "Seller Verification Form" },
    ],
  },
  {
    title: "Delivery Boy",
    icon: Bike,
    children: [
      { href: "/admin/riders", title: "All Delivery Boy" },
      { href: "/admin/riders?action=new", title: "Add Delivery Boy" },
      { href: "/admin/riders?tab=payments", title: "Payment Histories" },
      { href: "/admin/riders?tab=collections", title: "Collected Histories" },
      { href: "/admin/riders?tab=cancel-requests", title: "Cancel Request" },
      { href: "/admin/riders?tab=config", title: "Configuration" },
    ],
  },

  {
    section: "MARKETING & PROMOTIONS",
    title: "Promotion & Offers",
    icon: Sparkles,
    children: [
      { href: "/admin/marketing", title: "Promotion & Offers Home" },
      { href: "/admin/marketing?tab=promotional", title: "Promotional Product" },
      { href: "/admin/marketing?tab=seller-promotional", title: "Seller Promotional Product" },
      { href: "/admin/marketing?tab=flash-sales", title: "Flash Sales" },
      { href: "/admin/marketing?tab=category-discount", title: "Category Based Discount" },
      { href: "/admin/marketing?tab=coupon", title: "Coupon" },
    ],
  },
  {
    title: "Marketing",
    icon: Megaphone,
    children: [
      { href: "/admin/marketing?tab=home", title: "Marketing Home" },
      { href: "/admin/marketing?tab=popups", title: "Dynamic Pop-up" },
      { href: "/admin/marketing?tab=custom-alert", title: "Custom Alert" },
      { href: "/admin/marketing?tab=sale-alert", title: "Custom Sell Alert" },
      { href: "/admin/notifications?tab=email-templates", title: "Email Templates" },
      {
        title: "Blog System",
        children: [
          { href: "/admin/blogs", title: "All Blog Posts" },
          { href: "/admin/blogs?tab=categories", title: "Categories" },
        ],
      },
      { href: "/admin/marketing?tab=newsletters", title: "Newsletters" },
      {
        title: "Notification",
        children: [
          { href: "/admin/notifications?tab=types", title: "Notification Types" },
          { href: "/admin/notifications?tab=custom", title: "Custom Notification" },
          { href: "/admin/notifications?tab=history", title: "Custom Notification History" },
          { href: "/admin/notifications", title: "Settings" },
        ],
      },
      { href: "/admin/otp-sms?tab=bulk-sms", title: "Bulk SMS" },
      { href: "/admin/marketing?tab=subscribers", title: "Subscribers" },
      { href: "/admin/marketing?tab=visitors", title: "Custom Visitors" },
    ],
  },
  {
    title: "Marketing Analytics",
    icon: BarChart3,
    children: [
      { href: "/admin/marketing?tab=analytics", title: "Marketing Analytics Home" },
      { href: "/admin/marketing?tab=ga4", title: "Google Analytics (GA4)" },
      { href: "/admin/reports?tab=ga4", title: "Google Analytics Reports" },
      { href: "/admin/marketing?tab=gtm", title: "Google TAG Manager" },
      { href: "/admin/marketing?tab=meta-pixel", title: "Meta Pixel" },
      { href: "/admin/marketing?tab=meta-capi", title: "Meta Conversion API" },
      {
        title: "Google Marchant Center",
        children: [
          { href: "/admin/marketing?tab=gmc-config", title: "Configuration" },
          { href: "/admin/marketing?tab=feeds", title: "Generate Feed" },
        ],
      },
      {
        title: "Facebook Catalogue",
        children: [
          { href: "/admin/marketing?tab=fb-config", title: "Configuration" },
          { href: "/admin/marketing?tab=fb-feed", title: "Generate Feed" },
        ],
      },
      { href: "/admin/website?tab=custom-script", title: "Custom Script" },
      { href: "/admin/system?tab=sitemap", title: "Sitemap Generator" },
      { href: "/admin/website?tab=seo", title: "Global SEO" },
    ],
  },
  {
    title: "Affiliate System",
    icon: UserCheck,
    children: [
      { href: "/admin/affiliate?tab=form", title: "Affiliate Registration Form" },
      { href: "/admin/affiliate", title: "Affiliate Configurations" },
      { href: "/admin/affiliate?tab=users", title: "Affiliate Users" },
      { href: "/admin/affiliate?tab=referrals", title: "Referral Users" },
      { href: "/admin/affiliate?tab=withdraws", title: "Affiliate Withdraw Requests" },
      { href: "/admin/affiliate?tab=logs", title: "Affiliate Logs" },
    ],
  },
  {
    title: "Club Point System",
    icon: Sparkles,
    children: [
      { href: "/admin/club-points", title: "Club Point Configurations" },
      { href: "/admin/club-points?tab=products", title: "Set Product Point" },
      { href: "/admin/club-points?tab=users", title: "User Points" },
    ],
  },

  {
    section: "REPORT",
    title: "Report Center",
    icon: BarChart3,
    children: [
      { href: "/admin/reports", title: "Earning Report" },
      { href: "/admin/reports?tab=inhouse-sale", title: "In House Product Sale" },
      { href: "/admin/reports?tab=seller-sale", title: "Seller Products Sale" },
      { href: "/admin/reports?tab=stock", title: "Products Stock" },
      { href: "/admin/reports?tab=wishlist", title: "Products wishlist" },
      { href: "/admin/reports?tab=searches", title: "User Searches" },
      { href: "/admin/reports?tab=commission", title: "Commission History" },
      { href: "/admin/reports?tab=wallet", title: "Wallet Recharge History" },
    ],
  },

  {
    section: "CONTENT & DESIGN",
    title: "Design Studio",
    icon: Globe,
    children: [
      { href: "/admin/website", title: "Design Studio Home" },
      { href: "/admin/website?tab=select-homepage", title: "Select Homepage" },
      { href: "/admin/website?tab=homepage-settings", title: "Homepage Settings" },
      { href: "/admin/website?tab=fonts", title: "Font Family" },
      { href: "/admin/website?tab=auth-layout", title: "Authentication Layout & Settings" },
      { href: "/admin/website?tab=select-header", title: "Select Header" },
      { href: "/admin/website?tab=header-settings", title: "Header Settings" },
      {
        title: "Top Bar",
        children: [
          { href: "/admin/website?tab=top-bar", title: "Top Bar List" },
          { href: "/admin/website?tab=top-bar-settings", title: "Top Bar Settings" },
        ],
      },
      { href: "/admin/website?tab=all-category-layout", title: "All Category Layout" },
      { href: "/admin/website?tab=product-details", title: "Product Details" },
      { href: "/admin/website?tab=select-footer", title: "Select Footer" },
      { href: "/admin/website?tab=footer-settings", title: "Footer Settings" },
      { href: "/admin/website?tab=pages", title: "Pages" },
      { href: "/admin/website?tab=system-setup", title: "System Setup" },
      { href: "/admin/website?tab=appearance", title: "Appearance" },
      { href: "/admin/website?tab=logo", title: "Logo & Favicon" },
      { href: "/admin/website?tab=banners", title: "Banners & Sliders" },
      {
        title: "Element",
        children: [{ href: "/admin/website?tab=elements", title: "All Elements" }],
      },
    ],
  },
  {
    title: "AI Studio",
    icon: Bot,
    children: [
      { href: "/admin/ai?tab=product", title: "Add/Edit Product With AI" },
      { href: "/admin/ai?tab=prompts", title: "Prompt Templates" },
      { href: "/admin/ai?tab=usage", title: "Token Usage" },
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
      { href: "/admin/support?tab=conversations", title: "Product Conversations" },
      { href: "/admin/support?tab=queries", title: "Product Queries" },
      { href: "/admin/seller-hub", title: "Seller Requests" },
      { href: "/admin/support?tab=contacts", title: "Contacts" },
    ],
  },

  {
    section: "INTEGRATIONS",
    title: "Payment Gateways",
    icon: CreditCard,
    children: [
      { href: "/admin/payments", title: "Payment Methods" },
      { href: "/admin/payments?group=cybersource", title: "Cybersource Payment Gateway" },
      { href: "/admin/payments?group=asian", title: "Asian Payment Gateway" },
      { href: "/admin/payments?group=african", title: "African Payment Gateway" },
      {
        title: "Offline Payment System",
        children: [
          { href: "/admin/payments?tab=manual", title: "Manual Payment Methods" },
          { href: "/admin/payments?tab=offline-orders", title: "Offline Payment Orders" },
          { href: "/admin/payments?tab=offline-wallet", title: "Offline Wallet Recharge" },
          { href: "/admin/payments?tab=offline-customer-pkg", title: "Offline Customer Package Payments" },
          { href: "/admin/payments?tab=offline-seller-pkg", title: "Offline Seller Package Payments" },
          { href: "/admin/payments?tab=offline-payouts", title: "Offline Payout Methods" },
        ],
      },
      { href: "/admin/payments?group=knet", title: "Knet Payment Gateway" },
      { href: "/admin/payments?group=uddoktapay", title: "Uddoktapay" },
    ],
  },
  {
    title: "OTP System",
    icon: ShieldCheck,
    children: [
      { href: "/admin/otp-sms", title: "OTP System Settings" },
      { href: "/admin/otp-sms?tab=config", title: "OTP Configurations" },
      { href: "/admin/otp-sms?tab=templates", title: "SMS Templates" },
    ],
  },
  {
    title: "GST System",
    icon: Percent,
    children: [
      { href: "/admin/taxes", title: "Unverified Sellers" },
      { href: "/admin/taxes?tab=hsn", title: "HSN Assign" },
      { href: "/admin/taxes?tab=wholesale", title: "Wholesale Products" },
      { href: "/admin/taxes?tab=preorder", title: "Preorder Products" },
      { href: "/admin/taxes?tab=auction", title: "Auction Products" },
    ],
  },
  {
    title: "Shipping System",
    icon: Truck,
    children: [
      { href: "/admin/couriers?provider=shiprocket", title: "Shiprocket" },
      { href: "/admin/couriers?provider=steadfast", title: "Steadfast" },
      { href: "/admin/couriers?provider=pathao", title: "Pathao" },
      {
        title: "Redx",
        children: [
          { href: "/admin/couriers?provider=redx", title: "Redx Configuration" },
          { href: "/admin/couriers?provider=redx&tab=store", title: "Redx Pickup Store" },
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
      { href: "/admin/setup?tab=languages", title: "Languages" },
      { href: "/admin/setup?tab=currency", title: "Currency" },
      { href: "/admin/setup?tab=smtp", title: "SMTP Settings" },
      { href: "/admin/setup?tab=filesystem", title: "File System & Cache Configuration" },
      { href: "/admin/setup?tab=social-login", title: "Social media Logins" },
      {
        title: "Facebook",
        children: [
          { href: "/admin/setup?tab=whatsapp", title: "WhatsApp Chat" },
          { href: "/admin/setup?tab=fb-comment", title: "Facebook Comment" },
        ],
      },
      {
        title: "Google",
        children: [
          { href: "/admin/setup?tab=recaptcha", title: "Google reCAPTCHA" },
          { href: "/admin/setup?tab=gmap", title: "Google Map" },
          { href: "/admin/setup?tab=firebase", title: "Google Firebase" },
        ],
      },
      {
        title: "Shipping",
        children: [
          { href: "/admin/shipping", title: "Select Shipping Method" },
          { href: "/admin/shipping?tab=config", title: "Shipping Configuration" },
          { href: "/admin/shipping?tab=countries", title: "Shipping Countries" },
          { href: "/admin/shipping?tab=states", title: "Shipping States" },
          { href: "/admin/shipping?tab=cities", title: "Shipping Cities" },
          { href: "/admin/shipping?tab=areas", title: "Shipping Areas" },
          { href: "/admin/shipping?tab=zones", title: "Shipping Zones" },
          { href: "/admin/shipping?tab=carrier", title: "Shipping Carrier" },
          { href: "/admin/shipping?tab=pickup", title: "Pickup Addresses" },
          { href: "/admin/shipping?tab=box-size", title: "Shipping Box Size Configuration" },
        ],
      },
    ],
  },
  {
    title: "Staffs",
    icon: Building2,
    children: [
      { href: "/admin/staff", title: "All staffs" },
      { href: "/admin/staff?tab=permissions", title: "Staff permissions" },
    ],
  },
  {
    title: "System",
    icon: ShieldCheck,
    children: [
      { href: "/admin/system", title: "Update & Audit Logs" },
      { href: "/admin/system?tab=server", title: "Server status" },
    ],
  },
  { href: "/admin/modules?tab=addons", title: "Addon Manager", icon: Boxes },
  {
    title: "Landing Page Setup",
    icon: FileText,
    children: [
      { href: "/admin/website?tab=landing-header", title: "Header Nav" },
      { href: "/admin/website?tab=landing-page", title: "Landing Page" },
      { href: "/admin/website?tab=landing-footer", title: "Footer Settings" },
    ],
  },
  {
    title: "Customization",
    icon: Sparkles,
    children: [
      { href: "/admin/couriers", title: "Courier Management" },
      { href: "/admin/shipping-labels", title: "Shipping Labels" },
      { href: "/admin/sourcing", title: "Kazi Platform API" },
      { href: "/admin/sourcing?tab=orders", title: "Sourcing Orders" },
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
          { href: "/seller/products?action=new", title: "Add New Product" },
          { href: "/seller/products?type=digital&action=new", title: "Add New Digital Product" },
        ],
      },
      {
        title: "Product Setup",
        children: [
          {
            title: "Notes",
            children: [
              { href: "/seller/product-setup?tab=notes&action=new", title: "Add New Note" },
              { href: "/seller/product-setup?tab=notes", title: "Note List" },
            ],
          },
          { href: "/seller/product-setup?tab=size-chart", title: "Size Chart" },
        ],
      },
      {
        title: "Product Operation",
        children: [
          { href: "/seller/products?tab=bulk", title: "Product Bulk Upload" },
          { href: "/seller/reviews", title: "Product Reviews" },
          { href: "/seller/product-setup?tab=custom-label", title: "Custom Label" },
        ],
      },
    ],
  },
  {
    title: "Auction Products",
    icon: Gavel,
    children: [
      { href: "/seller/products?type=auction&action=new", title: "Add New Auction Product" },
      { href: "/seller/products?type=auction", title: "All Auction Products" },
      { href: "/seller/orders?type=auction", title: "Auction Product Orders" },
    ],
  },
  {
    title: "Wholesale Products",
    icon: Boxes,
    children: [
      { href: "/seller/products?type=wholesale&action=new", title: "Add New Wholesale Product" },
      { href: "/seller/products?type=wholesale", title: "All Wholesale Products" },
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
      { href: "/seller/pos?tab=config", title: "POS Configuration" },
      { href: "/seller/pos?tab=orders", title: "POS Orders" },
      { href: "/seller/pos?tab=products", title: "POS Products" },
    ],
  },
  {
    title: "Refunds",
    icon: RefreshCcw,
    children: [
      { href: "/seller/refunds", title: "Received Refund Request" },
      { href: "/seller/refunds?tab=config", title: "Refund Configuration" },
    ],
  },
  {
    title: "Preorder",
    icon: Tag,
    children: [
      { href: "/seller/preorder", title: "Preorder Home" },
      { href: "/seller/preorder?action=new", title: "Add New Preorder Product" },
      { href: "/seller/preorder?tab=products", title: "Preorder Products" },
      {
        title: "Orders (Preorder)",
        children: [
          { href: "/seller/preorder?tab=orders", title: "All Orders" },
          { href: "/seller/preorder?tab=delayed-prepayment", title: "Delayed Prepayment Orders" },
          { href: "/seller/preorder?tab=delayed-final", title: "Delayed Final Orders" },
        ],
      },
      { href: "/seller/preorder?tab=settings", title: "Preorder Settings" },
      { href: "/seller/preorder?tab=commission", title: "Preorder Commission History" },
      { href: "/seller/preorder?tab=conversations", title: "Product Conversations" },
      { href: "/seller/preorder?tab=queries", title: "Product Queries" },
      { href: "/seller/preorder?tab=reviews", title: "Product Reviews" },
    ],
  },

  { section: "FINANCE", href: "/seller/payouts", title: "Money Withdraw", icon: Wallet },
  { href: "/seller/payouts?tab=history", title: "Payment History", icon: Receipt },
  { href: "/seller/payouts?tab=commission", title: "Commission", icon: Percent },

  {
    section: "COMMUNICATION",
    title: "Support & Communication",
    icon: MessageSquare,
    children: [
      { href: "/seller/support?tab=conversations", title: "Conversations" },
      { href: "/seller/support?tab=queries", title: "Product Queries" },
      { href: "/seller/support", title: "Support Ticket" },
    ],
  },

  {
    section: "MARKETING & PROMOTIONS",
    title: "Promotion & Offers",
    icon: Megaphone,
    children: [
      { href: "/seller/marketing?tab=promotional", title: "Promotional Product" },
      { href: "/seller/marketing?tab=category-discount", title: "Category Wise Discount" },
      { href: "/seller/marketing", title: "Coupon" },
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
      { href: "/seller/packages?tab=history", title: "Purchase Packages" },
    ],
  },
  {
    title: "GST System",
    icon: FileText,
    children: [
      { href: "/seller/gst", title: "HSN Assign" },
      { href: "/seller/gst?tab=wholesale", title: "Wholesale Products" },
      { href: "/seller/gst?tab=preorder", title: "Preorder Products" },
      { href: "/seller/gst?tab=auction", title: "Auction Products" },
    ],
  },
];

export const riderLinks: NavItem[] = [
  { href: "/rider", title: "Dashboard", icon: LayoutDashboard },

  { section: "DELIVERIES", href: "/rider/deliveries?status=assigned", title: "Assigned Delivery", icon: Truck },
  { href: "/rider/deliveries?status=picked_up", title: "Picked Up Delivery", icon: Package },
  { href: "/rider/deliveries?status=on_the_way", title: "On The Way Delivery", icon: Bike },
  { href: "/rider/deliveries?status=pending", title: "Pending Delivery", icon: Boxes },
  { href: "/rider/deliveries?status=delivered", title: "Completed Delivery", icon: ShieldCheck },
  { href: "/rider/deliveries?status=cancelled", title: "Cancelled Delivery", icon: RefreshCcw },
  { href: "/rider/cancel-requests", title: "Request to Cancel", icon: FileText },

  { section: "FINANCE", href: "/rider/collections", title: "Total Collection", icon: Receipt },
  { href: "/rider/earnings", title: "Earnings", icon: Wallet },

  { section: "ACCOUNT", href: "/rider/profile", title: "Manage Profile", icon: UserCheck },
];

export const customerLinks: NavItem[] = [
  { href: "/account", title: "Overview", icon: UserRound },
  { href: "/account/orders", title: "Orders", icon: ShoppingBag },
  { href: "/account/wallet", title: "Wallet & Points", icon: Wallet },
  { href: "/account/wishlist", title: "Wishlist", icon: Heart },
  { href: "/account/tickets", title: "Support Tickets", icon: MessageSquare },
];
