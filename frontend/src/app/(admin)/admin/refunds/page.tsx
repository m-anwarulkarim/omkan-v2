"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface RefundRow {
  id: string;
  order_item_id: string;
  quantity: number;
  requested_minor: number;
  currency: string;
  status: string;
}

export default function AdminRefundsPage() {
  const [rows, setRows] = useState<RefundRow[]>([]);

  function load() {
    apiFetch<RefundRow[]>("/admin/refunds").then((r) => setRows(r.data ?? [])).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    await apiFetch(`/admin/refunds/${id}/decide`, { method: "POST", body: JSON.stringify({ decision }) }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Refund Requests" eyebrow="Sales & Refunds" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Request</TableHead><TableHead>Qty</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-xs text-slate-500">No refund requests.</TableCell></TableRow>
              ) : (
                rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id.slice(0, 8)}</TableCell>
                    <TableCell>{r.quantity}</TableCell>
                    <TableCell>{(r.requested_minor / 100).toFixed(2)} {r.currency}</TableCell>
                    <TableCell><Badge variant="secondary">{r.status}</Badge></TableCell>
                    <TableCell className="space-x-2 text-right">
                      {r.status === "requested" && (
                        <>
                          <Button size="sm" onClick={() => decide(r.id, "approved")}>Approve & Credit Wallet</Button>
                          <Button size="sm" variant="destructive" onClick={() => decide(r.id, "rejected")}>Reject</Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
