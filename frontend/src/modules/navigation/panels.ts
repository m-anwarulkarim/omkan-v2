import {
  BarChart3,
  Bike,
  Bot,
  Boxes,
  CreditCard,
  FileText,
  Globe,
  Heart,
  ImageIcon,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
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
    title: "Product Management",
    icon: Package,
    children: [
      {
        title: "Product Operation",
        children: [
          { href: "/admin/products", title: "All Products" },
          { href: "/admin/products?scope=inhouse", title: "In House Products" },
          { href: "/admin/products?scope=seller", title: "Seller Product" },
          { href: "/admin/products?type=digital", title: "Digital Products" },
          { href: "/admin/products?tab=bulk", title: "Bulk Import/Export" },
          { href: "/admin/reviews", title: "Product Reviews" },
        ],
      },
      {
        title: "Product Setup",
        children: [
          { href: "/admin/categories", title: "Categories" },
          { href: "/admin/brands", title: "Brand" },
          { href: "/admin/attributes", title: "Attribute & Colors" },
          { href: "/admin/attributes?tab=units", title: "Units & Warranty" },
          { href: "/admin/attributes?tab=size-guide", title: "Size Guide" },
          { href: "/admin/attributes?tab=labels", title: "Custom Label & Notes" },
        ],
      },
      {
        title: "Auction & Wholesale",
        children: [
          { href: "/admin/products?type=auction", title: "All Auction Products" },
          { href: "/admin/products?type=wholesale", title: "Wholesale Products" },
          { href: "/admin/products?type=preorder", title: "Preorder Products" },
        ],
      },
    ],
  },
  {
    title: "Orders & Sales",
    icon: ShoppingBag,
    children: [
      {
        title: "Sales",
        children: [
          { href: "/admin/orders", title: "All Orders" },
          { href: "/admin/orders?scope=inhouse", title: "Inhouse Orders" },
          { href: "/admin/orders?scope=seller", title: "Seller Orders" },
          { href: "/admin/orders?status=pending", title: "Unpaid / Pending Orders" },
        ],
      },
      {
        title: "POS System",
        children: [
          { href: "/admin/pos", title: "POS Manager" },
          { href: "/admin/pos?tab=orders", title: "POS Orders" },
        ],
      },
      {
        title: "Refunds",
        children: [
          { href: "/admin/refunds", title: "Refund Requests" },
          { href: "/admin/refunds?tab=reasons", title: "Refund Reasons" },
        ],
      },
      { href: "/admin/shipping-labels", title: "Shipping Labels" },
    ],
  },
  {
    title: "Users & Sellers",
    icon: Users,
    children: [
      {
        title: "Customers",
        children: [
          { href: "/admin/customers", title: "Customer List" },
          { href: "/admin/classified", title: "Classified Products" },
        ],
      },
      {
        title: "Sellers",
        children: [
          { href: "/admin/sellers", title: "All Sellers & KYC" },
          { href: "/admin/seller-hub", title: "Seller Hub & Requests" },
        ],
      },
      {
        title: "Delivery Boy",
        children: [
          { href: "/admin/riders", title: "All Delivery Boy" },
          { href: "/admin/riders?tab=cancel-requests", title: "Cancel Request" },
          { href: "/admin/riders?tab=collections", title: "Collected Histories" },
        ],
      },
      { href: "/admin/staff", title: "Staff & Permissions" },
    ],
  },
  {
    title: "Shipping & Couriers",
    icon: Truck,
    children: [
      {
        title: "Courier Management",
        children: [
          { href: "/admin/couriers?provider=steadfast", title: "Steadfast" },
          { href: "/admin/couriers?provider=pathao", title: "Pathao" },
          { href: "/admin/couriers?provider=redx", title: "Redx" },
          { href: "/admin/couriers?provider=shiprocket", title: "Shiprocket" },
          { href: "/admin/couriers", title: "UK & International" },
        ],
      },
      {
        title: "Shipping System",
        children: [
          { href: "/admin/shipping", title: "Shipping Configuration" },
          { href: "/admin/shipping?tab=carriers", title: "Carriers & Pickup Points" },
          { href: "/admin/shipping?tab=geo", title: "Countries, States & Cities" },
        ],
      },
    ],
  },
  {
    title: "Customization",
    icon: Sparkles,
    children: [
      { href: "/admin/sourcing", title: "Kazi Platform API" },
      { href: "/admin/sourcing?tab=orders", title: "Sourcing Orders" },
    ],
  },
  {
    title: "Marketing & Promotions",
    icon: Megaphone,
    children: [
      {
        title: "Promotion & Offers",
        children: [
          { href: "/admin/marketing", title: "Coupon & Flash Sales" },
          { href: "/admin/marketing?tab=feeds", title: "GMC & FB Catalogue" },
        ],
      },
    ],
  },
  {
    title: "Content & Design",
    icon: FileText,
    children: [
      { href: "/admin/website", title: "Website & CMS Pages" },
      { href: "/admin/blogs", title: "Blog System" },
      { href: "/admin/media", title: "Uploaded Files" },
    ],
  },
  {
    title: "Support & Communication",
    icon: MessageSquare,
    children: [
      { href: "/admin/support", title: "Tickets & Queries" },
      { href: "/admin/notifications", title: "Notifications" },
    ],
  },
  {
    title: "Integrations & Addons",
    icon: Boxes,
    children: [
      { href: "/admin/payments", title: "Payment Gateways" },
      { href: "/admin/taxes", title: "GST & Taxes" },
      { href: "/admin/otp-sms", title: "OTP & SMS" },
      { href: "/admin/affiliate", title: "Affiliate System" },
      { href: "/admin/club-points", title: "Club Point System" },
      { href: "/admin/ai", title: "AI Studio" },
    ],
  },
  { href: "/admin/reports", title: "Report Center", icon: BarChart3 },
  {
    title: "Setup & System",
    icon: Settings2,
    children: [
      { href: "/admin/modules", title: "Features Activation" },
      { href: "/admin/setup", title: "Platform Setup" },
      { href: "/admin/system", title: "System & Audit Logs" },
    ],
  },
];

export const sellerLinks: NavItem[] = [
  { href: "/seller", title: "Dashboard", icon: LayoutDashboard },
  { href: "/seller/products", title: "Products", icon: Package },
  { href: "/seller/orders", title: "Orders", icon: ShoppingBag },
  { href: "/seller/payouts", title: "Payouts", icon: Wallet },
];

export const riderLinks: NavItem[] = [{ href: "/rider", title: "Jobs & Finance", icon: Bike }];

export const customerLinks: NavItem[] = [
  { href: "/account", title: "Overview", icon: UserRound },
  { href: "/account/orders", title: "Orders", icon: ShoppingBag },
  { href: "/account/wallet", title: "Wallet & Points", icon: Wallet },
  { href: "/account/wishlist", title: "Wishlist", icon: Heart },
  { href: "/account/tickets", title: "Support Tickets", icon: MessageSquare },
];
