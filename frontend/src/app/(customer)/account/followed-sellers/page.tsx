"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerFollowedSellersPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Followed Sellers" eyebrow="Shopping" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Followed Sellers</CardTitle>
          <CardDescription>Stores you follow for new arrivals and exclusive offers.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">You are not following any shops yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
