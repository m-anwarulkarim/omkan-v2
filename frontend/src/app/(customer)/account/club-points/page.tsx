"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerClubPointsPage() {
  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<{ balance_points: number }>("/account/club-points")
      .then((r) => setBalance(r.data?.balance_points ?? 0))
      .catch(() => {});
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
        body: JSON.stringify({ points: Number(points) }),
      });
      setPoints("");
      setMsg("Points converted to wallet balance.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Conversion failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Earning Points" eyebrow="Wallet & Rewards" navItems={customerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Club Points Balance</CardTitle></CardHeader>
            <CardContent className="text-3xl font-bold">{balance} pts</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Convert to Wallet</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={convert} className="flex gap-2">
                <Input type="number" placeholder="Points to convert" value={points} onChange={(e) => setPoints(e.target.value)} required />
                <Button type="submit">Convert</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleSidebarShell>
  );
}
