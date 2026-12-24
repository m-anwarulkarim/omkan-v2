"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerAffiliateWithdrawsPage() {
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function requestWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/account/affiliate/withdraw", {
        method: "POST",
        body: JSON.stringify({ amount_minor: Math.round(Number(amount || "0") * 100), currency: "BDT" }),
      });
      setAmount("");
      setMsg("Affiliate withdraw request submitted.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Withdraw request failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Withdraw Request History" eyebrow="Affiliate" navItems={customerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card className="max-w-md">
          <CardHeader><CardTitle className="text-base">Request Affiliate Withdraw</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={requestWithdraw} className="flex gap-2">
              <Input type="number" step="0.01" placeholder="Amount (BDT)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              <Button type="submit">Withdraw</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
