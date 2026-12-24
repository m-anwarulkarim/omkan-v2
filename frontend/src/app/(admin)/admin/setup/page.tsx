"use client";

import Link from "next/link";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminLinks } from "@/modules/navigation/panels";
import { setupSections } from "@/modules/setup/sections";

export default function SetupHome() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Platform Setup" eyebrow="Infrastructure & Security" navItems={adminLinks}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {setupSections.map(({ slug, title, description, icon: Icon }) => (
          <Link key={slug} href={`/admin/setup/${slug}`}>
            <Card className="h-full transition hover:border-emerald-500">
              <CardHeader className="flex flex-row items-center gap-3 pb-2">
                <Icon size={20} className="text-emerald-600" />
                <CardTitle className="text-sm">{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-slate-500">{description}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </RoleSidebarShell>
  );
}
