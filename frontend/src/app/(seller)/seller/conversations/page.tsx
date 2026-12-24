"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface ConvRow {
  id: string;
  subject: string;
  status: string;
  updated_at: string;
}

export default function SellerConversationsPage() {
  const [convs, setConvs] = useState<ConvRow[]>([]);

  useEffect(() => {
    apiFetch<ConvRow[]>("/seller/conversations").then((r) => setConvs(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Conversations" eyebrow="Support & Communication" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead></TableRow></TableHeader>
            <TableBody>
              {convs.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No customer conversations yet.</TableCell></TableRow>
              ) : (
                convs.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.subject}</TableCell>
                    <TableCell><Badge variant="secondary">{c.status}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(c.updated_at).toLocaleString()}</TableCell>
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
