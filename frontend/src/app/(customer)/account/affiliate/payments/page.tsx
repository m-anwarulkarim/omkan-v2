"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerAffiliatePaymentsPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Affiliate Payment History" eyebrow="Affiliate" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment History</CardTitle>
          <CardDescription>Settled affiliate commission payouts.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">No affiliate payouts settled yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
