"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<{ id: string; code: string; subject: string; status: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; code: string; subject: string; status: string }[]>("/admin/tickets")
      .then((r) => setTickets(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Support Tickets & Queries" eyebrow="Customer Care" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Subject</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {tickets.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-500">No support tickets.</TableCell></TableRow>
              ) : (
                tickets.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs">{t.code}</TableCell>
                    <TableCell>{t.subject}</TableCell>
                    <TableCell><Badge variant="secondary">{t.status}</Badge></TableCell>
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
