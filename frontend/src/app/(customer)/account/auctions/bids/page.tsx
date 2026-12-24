"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerAuctionBidsPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Bidded Products" eyebrow="Auction" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Auction Bids</CardTitle>
          <CardDescription>Live and recent auction bids you have placed.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">You have not placed any auction bids yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
