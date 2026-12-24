"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SellerRefund {
  id: string;
  order_id: string;
  amount_minor: number;
  currency: string;
  status: string;
}

export default function SellerRefundsPage() {
  const [refunds, setRefunds] = useState<SellerRefund[]>([]);

  useEffect(() => {
    apiFetch<SellerRefund[]>("/seller/refunds").then((r) => setRefunds(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Received Refund Request" eyebrow="Refunds" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Refund ID</TableHead><TableHead>Order</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {refunds.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No refund requests received.</TableCell></TableRow>
              ) : (
                refunds.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id.slice(0, 8)}</TableCell>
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
    </RoleSidebarShell>
  );
}
