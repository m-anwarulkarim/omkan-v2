"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface PayoutRow {
  id: string;
  amount_minor: number;
  currency: string;
  status: string;
  requested_at: string;
}

export default function SellerWithdrawPage() {
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);

  function load() {
    apiFetch<PayoutRow[]>("/seller/payouts").then((r) => setPayouts(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function requestPayout(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) return;
    try {
      await apiFetch("/seller/payouts", {
        method: "POST",
        body: JSON.stringify({ amount_minor: Math.round(val * 100), currency: "BDT" }),
      });
      setMsg("Payout request submitted.");
      setAmount("");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Payout request failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Money Withdraw" eyebrow="Finance" navItems={sellerLinks}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Request Money Withdraw</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={requestPayout} className="flex gap-2">
              <Input type="number" step="0.01" placeholder="Amount (BDT)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              <Button type="submit">Submit Request</Button>
            </form>
            {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Requests</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {payouts.length === 0 ? (
              <p className="text-muted-foreground">No withdraw requests yet.</p>
            ) : (
              payouts.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center justify-between border-b pb-1.5">
                  <span>{(p.amount_minor / 100).toFixed(2)} {p.currency}</span>
                  <Badge variant="secondary">{p.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
