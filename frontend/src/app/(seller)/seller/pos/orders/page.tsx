"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerPOSOrdersPage() {
  const [orders, setOrders] = useState<{ id: string; order_number: string; status: string; total_minor: number; currency: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; order_number: string; status: string; total_minor: number; currency: string }[]>("/seller/orders")
      .then((r) => setOrders(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="POS Orders" eyebrow="POS System" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Order #</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No POS orders yet.</TableCell></TableRow>
              ) : (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.order_number}</TableCell>
                    <TableCell><Badge variant="secondary">{o.status}</Badge></TableCell>
                    <TableCell>{(o.total_minor / 100).toFixed(2)} {o.currency}</TableCell>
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
