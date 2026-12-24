"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface CommissionRow {
  id: string;
  order_item_id: string;
  currency: string;
  gross_minor: number;
  commission_minor: number;
  seller_earning_minor: number;
}

export default function SellerCommissionsPage() {
  const [commissions, setCommissions] = useState<CommissionRow[]>([]);

  useEffect(() => {
    apiFetch<CommissionRow[]>("/seller/commissions").then((r) => setCommissions(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Commission" eyebrow="Finance" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Order Item</TableHead><TableHead>Gross</TableHead><TableHead>Admin Commission</TableHead><TableHead>Net Earning</TableHead></TableRow></TableHeader>
            <TableBody>
              {commissions.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No commission entries yet.</TableCell></TableRow>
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
    </RoleSidebarShell>
  );
}
