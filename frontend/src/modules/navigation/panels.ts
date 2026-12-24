import {
  Bike,
  Boxes,
  Heart,
  ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings2,
  ShoppingBag,
  Store,
  UserRound,
  Wallet,
} from "lucide-react";

export const panels = [
  { href: "/admin", title: "Admin", description: "Operations and platform setup", icon: LayoutDashboard },
  { href: "/seller", title: "Seller", description: "Store and order workspace", icon: Store },
  { href: "/rider", title: "Rider", description: "Delivery workspace", icon: Bike },
  { href: "/account", title: "Customer", description: "Account and orders", icon: UserRound },
];

export const adminLinks = [
  { href: "/admin", title: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", title: "Orders", icon: ShoppingBag },
  { href: "/admin/riders", title: "Riders", icon: Bike },
  { href: "/admin/media", title: "Media Gallery", icon: ImageIcon },
  { href: "/admin/modules", title: "Modules", icon: Boxes },
  { href: "/admin/setup", title: "Platform Setup", icon: Settings2 },
];

export const sellerLinks = [
  { href: "/seller", title: "Dashboard", icon: LayoutDashboard },
  { href: "/seller/products", title: "Products", icon: Package },
  { href: "/seller/orders", title: "Orders", icon: ShoppingBag },
  { href: "/seller/payouts", title: "Payouts", icon: Wallet },
];

export const riderLinks = [
  { href: "/rider", title: "Jobs & Finance", icon: Bike },
];

export const customerLinks = [
  { href: "/account", title: "Overview", icon: UserRound },
  { href: "/account/orders", title: "Orders", icon: ShoppingBag },
  { href: "/account/wallet", title: "Wallet & Points", icon: Wallet },
  { href: "/account/wishlist", title: "Wishlist", icon: Heart },
  { href: "/account/tickets", title: "Support Tickets", icon: MessageSquare },
];
