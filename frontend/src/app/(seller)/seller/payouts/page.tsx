"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerPayoutsPage() {
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [commissions, setCommissions] = useState<{ id: string; seller_earning_minor: number; currency: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; seller_earning_minor: number; currency: string }[]>("/seller/commissions")
      .then((r) => setCommissions(r.data ?? []))
      .catch(() => {});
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
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Payout request failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Commissions & Payouts" eyebrow="Merchant Finance" navItems={sellerLinks}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Request Payout</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={requestPayout} className="flex gap-2">
              <Input type="number" step="0.01" placeholder="Amount (BDT)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              <Button type="submit">Request</Button>
            </form>
            {msg && <p className="mt-2 text-xs text-emerald-600">{msg}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Recent Commission Entries ({commissions.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {commissions.slice(0, 10).map((c) => (
              <div key={c.id} className="flex justify-between border-b pb-1.5">
                <span className="font-mono">{c.id.slice(0, 8)}</span>
                <span className="font-semibold">{(c.seller_earning_minor / 100).toFixed(2)} {c.currency}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
