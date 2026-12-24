"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminMarketingPage() {
  const [coupons, setCoupons] = useState<{ id: string; code: string; discount_type: string; status: string }[]>([]);
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("10");

  function load() {
    apiFetch<{ id: string; code: string; discount_type: string; status: string }[]>("/admin/coupons")
      .then((r) => setCoupons(r.data ?? []))
      .catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/admin/coupons", {
      method: "POST",
      body: JSON.stringify({ code: code.trim(), discount_type: "percent", value_percent: Number(percent) }),
    }).catch(() => {});
    setCode("");
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Marketing & Feeds" eyebrow="Promotions & Growth" navItems={adminLinks}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Create Percent Coupon</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={createCoupon} className="flex gap-2">
              <Input placeholder="SAVE10" value={code} onChange={(e) => setCode(e.target.value)} required />
              <Input type="number" min={1} max={100} value={percent} onChange={(e) => setPercent(e.target.value)} className="w-24" />
              <Button type="submit">Create</Button>
            </form>
            <div className="mt-4 space-y-2 text-xs">
              {coupons.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded border p-2">
                  <span className="font-mono font-semibold">{c.code}</span>
                  <Badge variant="secondary">{c.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Product Feeds</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            <p>Facebook Catalogue CSV: <code>/feeds/facebook-catalogue.csv</code></p>
            <p>Google Merchant XML: <code>/feeds/google-merchant.xml</code></p>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
