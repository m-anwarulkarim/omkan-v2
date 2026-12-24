"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface SellerRow {
  id: string;
  email: string;
  verification_status: string;
  shop_name: string;
  shop_status: string;
}

export default function AdminSellersPage() {
  const [rows, setRows] = useState<SellerRow[]>([]);

  function load() {
    apiFetch<SellerRow[]>("/admin/sellers").then((r) => setRows(r.data ?? [])).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    await apiFetch(`/admin/sellers/${id}/decision`, { method: "POST", body: JSON.stringify({ decision }) }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Sellers & KYC Verification" eyebrow="Merchant Control" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Email</TableHead><TableHead>Shop</TableHead><TableHead>KYC</TableHead><TableHead className="text-right">Action</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-xs text-slate-500">No sellers registered yet.</TableCell></TableRow>
              ) : (
                rows.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-xs">{s.email}</TableCell>
                    <TableCell className="font-medium">{s.shop_name || "—"}</TableCell>
                    <TableCell><Badge variant="secondary">{s.verification_status}</Badge></TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button size="sm" onClick={() => decide(s.id, "approved")}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => decide(s.id, "rejected")}>Reject</Button>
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
