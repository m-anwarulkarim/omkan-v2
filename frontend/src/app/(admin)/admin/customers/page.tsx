"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<{ id: string; email: string; status: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; email: string; status: string }[]>("/admin/users").then((r) => setUsers(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Customers & Users" eyebrow="User Management" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead>User ID</TableHead></TableRow></TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-500">No users found.</TableCell></TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.email}</TableCell>
                    <TableCell><Badge variant="secondary">{u.status}</Badge></TableCell>
                    <TableCell className="font-mono text-xs">{u.id}</TableCell>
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
