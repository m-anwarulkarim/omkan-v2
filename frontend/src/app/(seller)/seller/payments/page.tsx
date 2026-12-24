"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface PayoutRow {
  id: string;
  amount_minor: number;
  currency: string;
  status: string;
  requested_at: string;
}

export default function SellerPaymentHistoryPage() {
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);

  useEffect(() => {
    apiFetch<PayoutRow[]>("/seller/payouts").then((r) => setPayouts(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Payment History" eyebrow="Finance" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Request ID</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Requested At</TableHead></TableRow></TableHeader>
            <TableBody>
              {payouts.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No payment history yet.</TableCell></TableRow>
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
    </RoleSidebarShell>
  );
}
