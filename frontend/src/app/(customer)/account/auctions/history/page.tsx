"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerAuctionHistoryPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Auction Purchase History" eyebrow="Auction" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Auction Purchase History</CardTitle>
          <CardDescription>Won auctions and completed auction orders.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">No won auction orders yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
