"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerAffiliatePage() {
  const [data, setData] = useState<{ referral_code?: string; balance_minor?: number; clicks?: number }>({});

  useEffect(() => {
    apiFetch<{ referral_code?: string; balance_minor?: number; clicks?: number }>("/account/affiliate")
      .then((r) => setData(r.data ?? {}))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Customer" title="Affiliate System" eyebrow="Affiliate" navItems={customerLinks}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Referral Code</CardTitle></CardHeader>
          <CardContent className="font-mono text-lg font-bold">{data.referral_code ?? "Not enrolled"}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Affiliate Balance</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">৳{((data.balance_minor ?? 0) / 100).toFixed(2)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Referral Clicks</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">{data.clicks ?? 0}</CardContent>
        </Card>
      </div>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Share & Earn</CardTitle>
          <CardDescription>Share your referral code with friends to earn affiliate commission on qualified purchases.</CardDescription>
        </CardHeader>
      </Card>
    </RoleSidebarShell>
  );
}
