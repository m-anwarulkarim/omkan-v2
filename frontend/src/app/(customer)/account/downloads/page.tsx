"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerDownloadsPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Downloads" eyebrow="Digital Purchases" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Digital Product Downloads</CardTitle>
          <CardDescription>Access files and license keys from your completed digital orders.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">No downloadable purchases yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
