"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  fulfillment_status: string;
  currency: string;
  total_minor: number;
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);

  function load() {
    apiFetch<OrderRow[]>("/account/orders").then((r) => setOrders(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function cancelOrder(id: string) {
    await apiFetch(`/account/orders/${id}/cancel`, { method: "POST" }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="My Orders" eyebrow="Customer Portal" navItems={customerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fulfillment</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-xs text-slate-500">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.order_number}</TableCell>
                    <TableCell><Badge variant="secondary">{o.status}</Badge></TableCell>
                    <TableCell>{o.fulfillment_status}</TableCell>
                    <TableCell>{(o.total_minor / 100).toFixed(2)} {o.currency}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/orders/track/${o.id}`}>Track</Link>
                      </Button>
                      {o.status === "pending" && (
                        <Button size="sm" variant="destructive" onClick={() => cancelOrder(o.id)}>
                          Cancel
                        </Button>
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
