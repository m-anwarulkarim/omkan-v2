"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminSourcingPage() {
  const [orders, setOrders] = useState<{ id: string; provider: string; status: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; provider: string; status: string }[]>("/admin/sourcing-orders")
      .then((r) => setOrders(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Kazi Global Sourcing" eyebrow="External Sourcing" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Order ID</TableHead><TableHead>Provider</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-500">No external sourcing orders yet.</TableCell></TableRow>
              ) : (
                orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.id}</TableCell>
                    <TableCell>{o.provider}</TableCell>
                    <TableCell><Badge variant="secondary">{o.status}</Badge></TableCell>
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
