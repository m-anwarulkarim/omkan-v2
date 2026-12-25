"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { DataLoading } from "@/components/feedback/data-loading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { useApiFetch } from "@/lib/hooks/use-api-fetch";
import { riderLinks } from "@/modules/navigation/panels";

interface RiderJob {
  id: string;
  order_id: string;
  order_number: string;
  status: string;
  created_at: string;
}

export function RiderDeliveryList({
  title,
  statusFilter,
  emptyText,
}: {
  title: string;
  statusFilter: string;
  emptyText: string;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
  const { data: jobs, isLoading, error, refetch } = useApiFetch<RiderJob[]>(`/rider/jobs${qs}`);

  async function act(jobId: string, action: "accept" | "pickup" | "on-the-way" | "deliver") {
    setMsg(null);
    try {
      await apiFetch(`/rider/jobs/${jobId}/${action}`, { method: "POST" });
      setMsg(`Delivery status updated (${action}).`);
      refetch();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title={title} eyebrow="Deliveries" navItems={riderLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <DataLoading rows={5} columns={5} />
            ) : error ? (
              <DataLoadError message={error} onRetry={refetch} />
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Job ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!jobs || jobs.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">{emptyText}</TableCell></TableRow>
                ) : (
                  jobs.map((j) => (
                    <TableRow key={j.id}>
                      <TableCell className="font-medium">{j.order_number || "—"}</TableCell>
                      <TableCell className="font-mono text-xs">{j.id.slice(0, 8)}</TableCell>
                      <TableCell><Badge variant="secondary">{j.status}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(j.created_at).toLocaleString()}</TableCell>
                      <TableCell className="space-x-1.5 text-right">
                        {j.status === "unassigned" && <Button size="sm" onClick={() => act(j.id, "accept")}>Accept</Button>}
                        {j.status === "assigned" && <Button size="sm" onClick={() => act(j.id, "pickup")}>Pick Up</Button>}
                        {j.status === "picked_up" && <Button size="sm" onClick={() => act(j.id, "on-the-way")}>On the Way</Button>}
                        {j.status === "on_the_way" && <Button size="sm" onClick={() => act(j.id, "deliver")}>Deliver</Button>}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
