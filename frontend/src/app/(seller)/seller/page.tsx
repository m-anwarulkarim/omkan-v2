"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface ShopInfo {
  name?: string;
  slug?: string;
  status?: string;
  verification_status?: string;
}

interface SellerOverview {
  total_products: number;
  published_products: number;
  pending_products: number;
  total_orders: number;
  pending_orders: number;
  delivered_orders: number;
  gross_sales_minor: number;
  total_commission_minor: number;
  available_balance_minor: number;
  low_stock_count: number;
}

export default function SellerDashboardPage() {
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [overview, setOverview] = useState<SellerOverview | null>(null);

  useEffect(() => {
    apiFetch<ShopInfo>("/seller/shop").then((r) => setShop(r.data)).catch(() => {});
    apiFetch<SellerOverview>("/seller/overview").then((r) => setOverview(r.data)).catch(() => {});
  }, []);

  const fmt = (minor?: number) => `৳${((minor ?? 0) / 100).toLocaleString("en-BD", { minimumFractionDigits: 2 })}`;

  return (
    <RoleSidebarShell roleLabel="Seller" title="Seller Dashboard" eyebrow="Merchant Workspace" navItems={sellerLinks}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">Shop Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <div className="text-lg font-bold">{shop?.name ?? "My Store"}</div>
              <div className="flex items-center gap-2">
                <Badge variant={shop?.verification_status === "approved" ? "default" : "secondary"}>
                  {shop?.verification_status ?? "pending"}
                </Badge>
                <span className="text-xs text-muted-foreground">{shop?.status ?? "—"}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview?.total_products ?? 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview?.published_products ?? 0} published · {overview?.pending_products ?? 0} draft/pending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview?.total_orders ?? 0}</div>
              <p className="text-xs text-muted-foreground">
                {overview?.pending_orders ?? 0} active · {overview?.delivered_orders ?? 0} delivered
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">Available Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {fmt(overview?.available_balance_minor)}
              </div>
              <p className="text-xs text-muted-foreground">Gross: {fmt(overview?.gross_sales_minor)}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
              <CardDescription>Manage catalog, orders, POS, and withdrawals from one place.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild><Link href="/seller/products?action=new">Add New Product</Link></Button>
              <Button variant="outline" asChild><Link href="/seller/orders">View Orders</Link></Button>
              <Button variant="outline" asChild><Link href="/seller/pos">Open POS</Link></Button>
              <Button variant="outline" asChild><Link href="/seller/payouts">Withdraw Money</Link></Button>
              <Button variant="outline" asChild><Link href="/seller/settings">Shop Settings</Link></Button>
              <Button variant="outline" asChild><Link href="/seller/packages">Packages</Link></Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Inventory Alerts</CardTitle>
              <CardDescription>Variants with stock ≤ 5 units</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-3xl font-bold text-amber-600">{overview?.low_stock_count ?? 0}</span>
              <Button size="sm" variant="outline" asChild>
                <Link href="/seller/products">Review Stock</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleSidebarShell>
  );
}
