"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminSystemAuditPage() {
  const [logs, setLogs] = useState<{ id: string; action: string; entity_type: string; entity_id: string; created_at: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; action: string; entity_type: string; entity_id: string; created_at: string }[]>("/admin/audit-logs")
      .then((r) => setLogs(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="System & Audit Logs" eyebrow="Platform Governance" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>ID</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-xs text-slate-500">No audit entries yet.</TableCell></TableRow>
              ) : (
                logs.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell><Badge variant="secondary">{l.action}</Badge></TableCell>
                    <TableCell className="text-xs">{l.entity_type}</TableCell>
                    <TableCell className="font-mono text-xs">{l.entity_id}</TableCell>
                    <TableCell className="text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</TableCell>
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
