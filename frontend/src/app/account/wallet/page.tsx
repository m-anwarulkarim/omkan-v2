"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerWalletPage() {
  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState(0);
  const [convertQty, setConvertQty] = useState("10");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<{ balance_minor: number }>("/account/wallet").then((r) => setBalance(r.data.balance_minor ?? 0)).catch(() => {});
    apiFetch<{ points_balance: number }>("/account/club-points").then((r) => setPoints(r.data.points_balance ?? 0)).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function convert(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/account/club-points/convert", {
        method: "POST",
        body: JSON.stringify({ points: Number(convertQty), currency: "BDT" }),
      });
      setMsg("Club points converted to wallet.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Conversion failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Wallet & Club Points" eyebrow="Customer Portal" navItems={customerLinks}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Wallet Balance</CardTitle></CardHeader>
          <CardContent className="text-3xl font-bold">{(balance / 100).toFixed(2)} BDT</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Club Points ({points})</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={convert} className="flex gap-2">
              <Input type="number" min={10} value={convertQty} onChange={(e) => setConvertQty(e.target.value)} />
              <Button type="submit">Convert to Wallet</Button>
            </form>
            {msg && <p className="mt-2 text-xs text-emerald-600">{msg}</p>}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
