"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface RiderRow {
  id: string;
  user_id: string;
  status: string;
  vehicle_type?: string;
}

export default function AdminRidersPage() {
  const [riders, setRiders] = useState<RiderRow[]>([]);

  function load() {
    apiFetch<RiderRow[]>("/admin/riders").then((r) => setRiders(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    await apiFetch(`/admin/riders/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Delivery Riders" eyebrow="Admin Operations" navItems={adminLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rider ID</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {riders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-xs text-slate-500">
                    No riders found.
                  </TableCell>
                </TableRow>
              ) : (
                riders.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id}</TableCell>
                    <TableCell>{r.vehicle_type ?? "—"}</TableCell>
                    <TableCell><Badge variant="secondary">{r.status}</Badge></TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button size="sm" onClick={() => decide(r.id, "approved")}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => decide(r.id, "rejected")}>Reject</Button>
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
