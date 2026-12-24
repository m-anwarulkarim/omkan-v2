"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface EarningRow {
  id: string;
  order_number: string;
  amount_minor: number;
  currency: string;
  earned_at: string;
}

interface PayoutRow {
  id: string;
  amount_minor: number;
  currency: string;
  status: string;
  requested_at: string;
}

export default function RiderEarningsPage() {
  const [earnings, setEarnings] = useState<EarningRow[]>([]);
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);
  const [totalEarned, setTotalEarned] = useState(0);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<{ earnings: EarningRow[]; payouts: PayoutRow[] }>("/rider/earnings")
      .then((r) => {
        setEarnings(r.data?.earnings ?? []);
        setPayouts(r.data?.payouts ?? []);
      })
      .catch(() => {});
    apiFetch<{ total_earned_minor: number }>("/rider/finance")
      .then((r) => setTotalEarned(r.data?.total_earned_minor ?? 0))
      .catch(() => {});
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
      await apiFetch("/rider/payouts", {
        method: "POST",
        body: JSON.stringify({ amount_minor: Math.round(val * 100), currency: "BDT" }),
      });
      setAmount("");
      setMsg("Payout request submitted.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Payout request failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title="Earnings & Payouts" eyebrow="Finance" navItems={riderLinks}>
      <div className="space-y-6">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Total Earned</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold text-emerald-600">৳{(totalEarned / 100).toFixed(2)}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Request Payout</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={requestPayout} className="flex gap-2">
                <Input type="number" step="0.01" placeholder="Amount (BDT)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                <Button type="submit">Withdraw</Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="earnings">
          <TabsList>
            <TabsTrigger value="earnings">Earnings ({earnings.length})</TabsTrigger>
            <TabsTrigger value="payouts">Payout History ({payouts.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="earnings" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Order #</TableHead><TableHead>Amount</TableHead><TableHead>Earned At</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {earnings.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">No earnings yet.</TableCell></TableRow>
                    ) : (
                      earnings.map((e) => (
                        <TableRow key={e.id}>
                          <TableCell className="font-medium">{e.order_number}</TableCell>
                          <TableCell>{(e.amount_minor / 100).toFixed(2)} {e.currency}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{new Date(e.earned_at).toLocaleString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payouts" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Requested</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {payouts.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">No payout requests yet.</TableCell></TableRow>
                    ) : (
                      payouts.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>{(p.amount_minor / 100).toFixed(2)} {p.currency}</TableCell>
                          <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                          <TableCell className="text-xs text-muted-foreground">{new Date(p.requested_at).toLocaleString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleSidebarShell>
  );
}
