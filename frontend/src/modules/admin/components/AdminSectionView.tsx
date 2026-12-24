"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminLinks } from "@/modules/navigation/panels";

export function AdminSectionView({
  title,
  eyebrow,
  description,
}: {
  title: string;
  eyebrow: string;
  description: string;
}) {
  return (
    <RoleSidebarShell roleLabel="Admin" title={title} eyebrow={eyebrow} navItems={adminLinks}>
      <Card>
        <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
        <CardContent className="text-sm text-slate-600 dark:text-slate-300">{description}</CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
