"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminReportsPage() {
  const [rows, setRows] = useState<{ status: string; currency: string; order_count: number; total_minor: number }[]>([]);

  useEffect(() => {
    apiFetch<{ status: string; currency: string; order_count: number; total_minor: number }[]>("/admin/reports/sales")
      .then((r) => setRows(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Sales & Platform Reports" eyebrow="Analytics" navItems={adminLinks}>
      <div className="mb-4 flex justify-end">
        <Button variant="outline" size="sm" asChild>
          <a href="/api/v1/admin/reports/orders.csv" target="_blank" rel="noreferrer">Download Orders CSV</a>
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Status</TableHead><TableHead>Currency</TableHead><TableHead>Orders</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-xs text-slate-500">No sales data yet.</TableCell></TableRow>
              ) : (
                rows.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell className="capitalize">{r.status}</TableCell>
                    <TableCell>{r.currency}</TableCell>
                    <TableCell>{r.order_count}</TableCell>
                    <TableCell>{(r.total_minor / 100).toFixed(2)}</TableCell>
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
