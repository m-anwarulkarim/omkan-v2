"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Boxes, Bike, ShoppingBag, Store, Users } from "lucide-react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface OverviewData {
  total_orders?: number;
  pending_products?: number;
  pending_sellers?: number;
  total_users?: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData>({});

  useEffect(() => {
    apiFetch<OverviewData>("/admin/overview").then((r) => setData(r.data ?? {})).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Executive Dashboard" eyebrow="Admin Workspace" navItems={adminLinks}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium uppercase text-slate-500">Orders</CardTitle>
              <ShoppingBag size={16} className="text-emerald-600" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">{data.total_orders ?? 0}</CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium uppercase text-slate-500">Pending Products</CardTitle>
              <Boxes size={16} className="text-amber-600" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">{data.pending_products ?? 0}</CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium uppercase text-slate-500">Pending Sellers</CardTitle>
              <Store size={16} className="text-sky-600" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">{data.pending_sellers ?? 0}</CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium uppercase text-slate-500">Users</CardTitle>
              <Users size={16} className="text-violet-600" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">{data.total_users ?? 0}</CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-base">Orders & Fulfillment</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-500">
              <p>Manage statuses, assign riders, apply or revert price adjustments, and export CSVs.</p>
              <Button size="sm" variant="outline" asChild>
                <Link href="/admin/orders" className="inline-flex items-center gap-1.5">Open Orders <ArrowRight size={14} /></Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Modules & Feature Toggles</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-500">
              <p>Enable or disable POS, Affiliate, Auction, Preorder, Club Points, OTP, and Kazi Sourcing.</p>
              <Button size="sm" variant="outline" asChild>
                <Link href="/admin/modules" className="inline-flex items-center gap-1.5">Manage Toggles <ArrowRight size={14} /></Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Couriers & Riders</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-500">
              <p>Configure Steadfast, UK/International couriers, rider onboarding, and COD settlements.</p>
              <Button size="sm" variant="outline" asChild>
                <Link href="/admin/riders" className="inline-flex items-center gap-1.5"><Bike size={14} /> Open Riders</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleSidebarShell>
  );
}
