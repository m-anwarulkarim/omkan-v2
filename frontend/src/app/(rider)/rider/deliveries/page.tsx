"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface RiderJob {
  id: string;
  order_id: string;
  order_number: string;
  status: string;
  created_at: string;
}

const statusMap: Record<string, string> = {
  assigned: "assigned",
  picked_up: "picked_up",
  on_the_way: "on_the_way",
  pending: "unassigned",
  delivered: "delivered",
  cancelled: "cancelled",
};

function RiderDeliveriesInner() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status") ?? "assigned";
  const [tab, setTab] = useState(statusParam);
  const [jobs, setJobs] = useState<RiderJob[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(statusParam);
  }, [statusParam]);

  function load(currentTab: string) {
    const queryStatus = statusMap[currentTab] ?? "";
    const qs = queryStatus ? `?status=${encodeURIComponent(queryStatus)}` : "";
    apiFetch<RiderJob[]>(`/rider/jobs${qs}`).then((r) => setJobs(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load(tab);
  }, [tab]);

  async function act(jobId: string, action: "accept" | "pickup" | "on-the-way" | "deliver") {
    setMsg(null);
    try {
      await apiFetch(`/rider/jobs/${jobId}/${action}`, { method: "POST" });
      setMsg(`Delivery status updated (${action}).`);
      load(tab);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title="Deliveries" eyebrow="Deliveries" navItems={riderLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            <TabsTrigger value="assigned">Assigned</TabsTrigger>
            <TabsTrigger value="picked_up">Picked Up</TabsTrigger>
            <TabsTrigger value="on_the_way">On The Way</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="delivered">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>

        <Card>
          <CardContent className="p-0">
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
                {jobs.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No deliveries in this status.</TableCell></TableRow>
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
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}

export default function RiderDeliveriesPage() {
  return (
    <Suspense fallback={null}>
      <RiderDeliveriesInner />
    </Suspense>
  );
}
