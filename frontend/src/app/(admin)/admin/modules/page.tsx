"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

const defaultModules = [
  "modules.affiliate.enabled",
  "modules.auction.enabled",
  "modules.club_point.enabled",
  "modules.offline_payment.enabled",
  "modules.otp.enabled",
  "modules.pos.enabled",
  "modules.refund.enabled",
  "modules.seller_subscription.enabled",
  "modules.wholesale.enabled",
  "modules.delivery_boy.enabled",
  "modules.preorder.enabled",
  "modules.ai.enabled",
  "modules.kazi_sourcing.enabled",
];

export default function AdminModulesPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    apiFetch<Record<string, boolean>>("/admin/modules")
      .then((r) => setToggles(r.data ?? {}))
      .catch(() => {});
  }, []);

  async function handleToggle(key: string, nextVal: boolean) {
    setToggles((prev) => ({ ...prev, [key]: nextVal }));
    await apiFetch(`/admin/modules/${encodeURIComponent(key)}`, {
      method: "PATCH",
      body: JSON.stringify({ enabled: nextVal }),
    }).catch(() => {});
  }

  const keys = Array.from(new Set([...defaultModules, ...Object.keys(toggles)])).sort();

  return (
    <RoleSidebarShell roleLabel="Admin" title="Module Feature Toggles" eyebrow="Platform Control" navItems={adminLinks}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {keys.map((key) => {
          const checked = toggles[key] ?? true;
          return (
            <Card key={key}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-semibold">{key.replace("modules.", "").replace(".enabled", "")}</p>
                  <p className="text-xs text-slate-500">{key}</p>
                </div>
                <Switch checked={checked} onCheckedChange={(val) => handleToggle(key, val)} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </RoleSidebarShell>
  );
}
