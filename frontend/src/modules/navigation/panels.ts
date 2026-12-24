import { Bike, Boxes, LayoutDashboard, Settings2, Store, UserRound } from "lucide-react";

export const panels = [
  { href: "/admin", title: "Admin", description: "Operations and platform setup", icon: LayoutDashboard },
  { href: "/seller", title: "Seller", description: "Store and order workspace", icon: Store },
  { href: "/rider", title: "Rider", description: "Delivery workspace", icon: Bike },
  { href: "/account", title: "Customer", description: "Account and orders", icon: UserRound },
];

export const adminLinks = [
  { href: "/admin", title: "Overview", icon: LayoutDashboard },
  { href: "/admin/setup", title: "Platform setup", icon: Settings2 },
  { href: "/admin/modules", title: "Modules", icon: Boxes },
];
