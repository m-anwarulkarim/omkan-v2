"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<{ id: string; email: string; roles?: string[] }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; email: string; roles?: string[] }[]>("/admin/staff").then((r) => setStaff(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Staff & RBAC Permissions" eyebrow="Access Control" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Staff Email</TableHead><TableHead>Roles</TableHead><TableHead>ID</TableHead></TableRow></TableHeader>
            <TableBody>
              {staff.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-500">No staff entries.</TableCell></TableRow>
              ) : (
                staff.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.email}</TableCell>
                    <TableCell>{(s.roles ?? ["admin"]).map((r) => <Badge key={r} variant="secondary" className="mr-1">{r}</Badge>)}</TableCell>
                    <TableCell className="font-mono text-xs">{s.id}</TableCell>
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
