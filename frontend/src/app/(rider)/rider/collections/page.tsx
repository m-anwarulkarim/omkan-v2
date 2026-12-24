"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface CollectionItem {
  id: string;
  order_number: string;
  amount_minor: number;
  currency: string;
  collected_at: string;
  settled_at?: string;
}

export default function RiderCollectionsPage() {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [unsettled, setUnsettled] = useState(0);

  useEffect(() => {
    apiFetch<CollectionItem[]>("/rider/collections").then((r) => setItems(r.data ?? [])).catch(() => {});
    apiFetch<{ cod_unsettled_minor: number }>("/rider/finance").then((r) => setUnsettled(r.data?.cod_unsettled_minor ?? 0)).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Rider" title="Total Collection" eyebrow="Finance" navItems={riderLinks}>
      <div className="space-y-4">
        <Card className="max-w-xs">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">COD Unsettled Balance</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold text-amber-600">৳{(unsettled / 100).toFixed(2)}</CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Collected At</TableHead>
                  <TableHead>Settlement</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No COD collections recorded.</TableCell></TableRow>
                ) : (
                  items.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.order_number}</TableCell>
                      <TableCell>{(c.amount_minor / 100).toFixed(2)} {c.currency}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(c.collected_at).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={c.settled_at ? "default" : "secondary"}>
                          {c.settled_at ? "Settled" : "Unsettled"}
                        </Badge>
                      </TableCell>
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
