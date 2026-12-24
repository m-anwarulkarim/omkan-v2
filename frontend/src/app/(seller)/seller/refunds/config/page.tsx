"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerRefundConfigPage() {
  const [autoAccept, setAutoAccept] = useState(false);
  const [windowDays, setWindowDays] = useState("7");

  return (
    <RoleSidebarShell roleLabel="Seller" title="Refund Configuration" eyebrow="Refunds" navItems={sellerLinks}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Refund Configuration</CardTitle>
          <CardDescription>Set return window and seller-level refund approval rules.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-md">
          <div className="space-y-1.5">
            <Label>Return Window (Days)</Label>
            <Input type="number" value={windowDays} onChange={(e) => setWindowDays(e.target.value)} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Auto-approve damaged-on-arrival claims</Label>
            <Switch checked={autoAccept} onCheckedChange={setAutoAccept} />
          </div>
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
