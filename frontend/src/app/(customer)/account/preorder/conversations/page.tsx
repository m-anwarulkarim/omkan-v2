"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerPreorderConversationsPage() {
  return (
    <RoleSidebarShell roleLabel="Customer" title="Preorder Conversations" eyebrow="Preorder" navItems={customerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Preorder Conversations</CardTitle>
          <CardDescription>Messages with sellers regarding your preorder items.</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">No preorder conversations yet.</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
