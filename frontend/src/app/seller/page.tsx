"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerDashboardPage() {
  const [shop, setShop] = useState<{ name?: string; status?: string; verification_status?: string } | null>(null);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    apiFetch<{ name?: string; status?: string; verification_status?: string }>("/seller/shop").then((r) => setShop(r.data)).catch(() => {});
    apiFetch<unknown[]>("/seller/inventory/low-stock").then((r) => setLowStockCount((r.data ?? []).length)).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Seller Dashboard" eyebrow="Merchant Workspace" navItems={sellerLinks}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">Shop</CardTitle></CardHeader>
          <CardContent className="text-lg font-bold">{shop?.name ?? "Shop profile"}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">Verification</CardTitle></CardHeader>
          <CardContent className="text-lg font-bold capitalize">{shop?.verification_status ?? "—"}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">Low Stock Alerts</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold text-amber-600">{lowStockCount}</CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
