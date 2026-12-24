"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface Method {
  id: string;
  code: string;
  provider: string;
  display_name: string;
  is_enabled: boolean;
}

export default function AdminPaymentsPage() {
  const [methods, setMethods] = useState<Method[]>([]);

  useEffect(() => {
    apiFetch<Method[]>("/admin/payments/methods").then((r) => setMethods(r.data ?? [])).catch(() => {});
  }, []);

  async function toggle(code: string, isEnabled: boolean) {
    setMethods((prev) => prev.map((m) => (m.code === code ? { ...m, is_enabled: isEnabled } : m)));
    await apiFetch("/admin/payments/methods", {
      method: "PATCH",
      body: JSON.stringify({ code, is_enabled: isEnabled }),
    }).catch(() => {});
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Payment Gateways" eyebrow="Finance & Settlement" navItems={adminLinks}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {methods.length === 0 ? (
          <p className="text-sm text-slate-500">No payment methods configured in database yet.</p>
        ) : (
          methods.map((m) => (
            <Card key={m.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-semibold">{m.display_name}</p>
                  <p className="text-xs text-slate-500 uppercase">{m.code}</p>
                </div>
                <Switch checked={m.is_enabled} onCheckedChange={(v) => toggle(m.code, v)} />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </RoleSidebarShell>
  );
}
