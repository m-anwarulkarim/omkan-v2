"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

interface RefundRow {
  id: string;
  order_id: string;
  amount_minor: number;
  currency: string;
  status: string;
}

export default function CustomerRefundsPage() {
  const [refunds, setRefunds] = useState<RefundRow[]>([]);
  const [orderId, setOrderId] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<RefundRow[]>("/account/refunds").then((r) => setRefunds(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/account/refunds", {
        method: "POST",
        body: JSON.stringify({ order_id: orderId.trim(), reason: reason.trim() }),
      });
      setOrderId("");
      setReason("");
      setMsg("Refund request submitted.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to submit refund request");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Refund Requests" eyebrow="Orders & Purchases" navItems={customerLinks}>
      <div className="space-y-6">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader><CardTitle className="text-base">Request a Refund</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Order UUID" value={orderId} onChange={(e) => setOrderId(e.target.value)} required />
              <Input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
              <Button type="submit">Submit Request</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {refunds.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No refund requests yet.</TableCell></TableRow>
                ) : (
                  refunds.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.order_id.slice(0, 8)}</TableCell>
                      <TableCell>{(r.amount_minor / 100).toFixed(2)} {r.currency}</TableCell>
                      <TableCell><Badge variant="secondary">{r.status}</Badge></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
