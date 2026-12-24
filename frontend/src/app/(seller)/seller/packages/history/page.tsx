"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SubItem {
  id: string;
  package_name: string;
  ends_at: string;
  status: string;
}

export default function SellerPurchasePackagesPage() {
  const [subs, setSubs] = useState<SubItem[]>([]);

  useEffect(() => {
    apiFetch<{ subscriptions: SubItem[] }>("/seller/packages")
      .then((r) => setSubs(r.data?.subscriptions ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Purchase Packages" eyebrow="Package" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Package</TableHead><TableHead>Status</TableHead><TableHead>Ends At</TableHead></TableRow></TableHeader>
            <TableBody>
              {subs.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No package purchases yet.</TableCell></TableRow>
              ) : (
                subs.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.package_name}</TableCell>
                    <TableCell><Badge variant="secondary">{s.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(s.ends_at).toLocaleDateString()}</TableCell>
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
