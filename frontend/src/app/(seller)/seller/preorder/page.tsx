"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerPreorderHomePage() {
  return (
    <RoleSidebarShell roleLabel="Seller" title="Preorder Home" eyebrow="Preorder" navItems={sellerLinks}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Active Preorders</CardTitle></CardHeader><CardContent className="text-2xl font-bold">0</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Prepayment Collected</CardTitle></CardHeader><CardContent className="text-2xl font-bold">৳0.00</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Pending Final Settlement</CardTitle></CardHeader><CardContent className="text-2xl font-bold">0</CardContent></Card>
      </div>
    </RoleSidebarShell>
  );
}
