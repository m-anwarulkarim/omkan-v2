"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerPreorderListPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Preorder List" eyebrow="Preorder" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Preorders</CardTitle>
          <CardDescription>Track your reserved preorder items, deposits, and final balance schedules.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">No preorder reservations yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
