"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminLinks } from "@/modules/navigation/panels";
import { setupSections } from "@/modules/setup/sections";

const notes: Record<string, string[]> = {
  database: ["PostgreSQL 16 runs in a private container network.", "20 versioned SQL migrations run before the API starts.", "Backup and restore drill recommended before production cutover."],
  cache: ["Redis 7 runs in the private network with password auth.", "Short-TTL HTTP caching active on hot catalog and storefront endpoints.", "Rate limits belong at both edge and application layers."],
  storage: ["Media asset metadata is recorded in PostgreSQL.", "Configure S3-compatible object storage before accepting public uploads.", "Admin gallery excludes user/seller/rider profile avatars and KYC docs."],
  cdn: ["Public assets can use a separate HTTPS asset domain.", "Point CDN to object storage with edge cache policy."],
  security: ["Keep signing secrets and database passwords in .env outside Git.", "JWT + RBAC permission middleware enforces every admin endpoint.", "Audit logs record sensitive configuration and moderation actions."],
  integrations: ["Payment, SMS, Courier, and Kazi Sourcing adapters live in isolated modules.", "Encrypted credentials and idempotent webhooks protect financial state."],
};

export default function SetupDetail() {
  const { section } = useParams<{ section: string }>();
  const item = setupSections.find(({ slug }) => slug === section);

  return (
    <RoleSidebarShell roleLabel="Admin" title={item?.title ?? "Platform Setup"} eyebrow="Admin Setup" navItems={adminLinks}>
      <div className="space-y-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/setup" className="inline-flex items-center gap-1.5"><ArrowLeft size={14} /> All Setup Sections</Link>
        </Button>
        <Card>
          <CardHeader><CardTitle className="text-base">{item?.description ?? "Configuration"}</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            {(notes[section ?? ""] ?? []).map((n, i) => (
              <div key={n} className="rounded-lg border p-3">
                <span className="mr-2 font-bold text-emerald-600">{String(i + 1).padStart(2, "0")}</span>
                {n}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
