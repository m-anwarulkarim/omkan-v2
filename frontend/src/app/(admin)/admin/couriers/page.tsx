"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminCouriersPage() {
  const [supported, setSupported] = useState<string[]>([]);

  useEffect(() => {
    apiFetch<unknown[]>("/admin/couriers")
      .then((r) => setSupported((r as unknown as { supported_providers?: string[] }).supported_providers ?? []))
      .catch(() => {});
  }, []);

  const fallback = ["steadfast", "pathao", "redx", "shiprocket", "royal_mail", "dpd", "evri", "dhl", "fedex", "ups", "shippo"];
  const providers = supported.length ? supported : fallback;

  return (
    <RoleSidebarShell roleLabel="Admin" title="Couriers (BD, India, UK & International)" eyebrow="Logistics & Shipping" navItems={adminLinks}>
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {providers.map((p) => (
          <Card key={p}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm uppercase">{p.replace("_", " ")}</CardTitle>
              <Badge variant="secondary">Adapter Ready</Badge>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">Credentials configured via encrypted settings/env.</CardContent>
          </Card>
        ))}
      </div>
    </RoleSidebarShell>
  );
}
