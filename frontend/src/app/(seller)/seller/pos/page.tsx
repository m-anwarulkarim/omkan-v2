"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerPOSManagerPage() {
  const [msg, setMsg] = useState<string | null>(null);

  async function openSession() {
    setMsg(null);
    try {
      await apiFetch("/seller/pos/sessions", { method: "POST", body: JSON.stringify({}) });
      setMsg("POS register session opened.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "POS module is disabled or unavailable");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="POS Manager" eyebrow="POS System" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Point of Sale Terminal</CardTitle>
            <CardDescription>Open a counter session and process in-store walk-in sales.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button onClick={openSession}>Open POS Session</Button>
            <Input className="max-w-xs" placeholder="Scan barcode or search SKU..." />
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
