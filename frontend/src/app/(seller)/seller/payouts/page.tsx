"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface CommissionRow {
  id: string;
  order_item_id: string;
  currency: string;
  gross_minor: number;
  commission_minor: number;
  seller_earning_minor: number;
  occurred_at: string;
}

interface PayoutRow {
  id: string;
  amount_minor: number;
  currency: string;
  status: string;
  requested_at: string;
}

function SellerPayoutsInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "withdraw";
  const [tab, setTab] = useState(initialTab === "history" || initialTab === "commission" ? initialTab : "withdraw");
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [commissions, setCommissions] = useState<CommissionRow[]>([]);
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);

  useEffect(() => {
    setTab(initialTab === "history" || initialTab === "commission" ? initialTab : "withdraw");
  }, [initialTab]);

  function load() {
    apiFetch<CommissionRow[]>("/seller/commissions").then((r) => setCommissions(r.data ?? [])).catch(() => {});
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
    <RoleSidebarShell roleLabel="Seller" title="Finance & Withdrawals" eyebrow="Finance" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="withdraw">Money Withdraw</TabsTrigger>
          <TabsTrigger value="history">Payment History</TabsTrigger>
          <TabsTrigger value="commission">Commission</TabsTrigger>
        </TabsList>

        <TabsContent value="withdraw" className="mt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Request Money Withdraw</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={requestPayout} className="flex gap-2">
                  <Input type="number" step="0.01" placeholder="Amount (BDT)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                  <Button type="submit">Submit Request</Button>
                </form>
                {msg && <p className="mt-2 text-xs text-emerald-600">{msg}</p>}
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
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Requested At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="py-6 text-center text-xs text-muted-foreground">No payment history.</TableCell></TableRow>
                  ) : (
                    payouts.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-mono text-xs">{p.id.slice(0, 8)}</TableCell>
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

        <TabsContent value="commission" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order Item</TableHead>
                    <TableHead>Gross</TableHead>
                    <TableHead>Admin Commission</TableHead>
                    <TableHead>Net Earning</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissions.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="py-6 text-center text-xs text-muted-foreground">No commission entries yet.</TableCell></TableRow>
                  ) : (
                    commissions.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-mono text-xs">{c.order_item_id.slice(0, 8)}</TableCell>
                        <TableCell>{(c.gross_minor / 100).toFixed(2)} {c.currency}</TableCell>
                        <TableCell>{(c.commission_minor / 100).toFixed(2)} {c.currency}</TableCell>
                        <TableCell className="font-semibold">{(c.seller_earning_minor / 100).toFixed(2)} {c.currency}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerPayoutsPage() {
  return (
    <Suspense fallback={null}>
      <SellerPayoutsInner />
    </Suspense>
  );
}
