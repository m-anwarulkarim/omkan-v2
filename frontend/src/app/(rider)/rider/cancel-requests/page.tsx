"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface CancelReq {
  id: string;
  job_id: string;
  order_number: string;
  reason: string;
  status: string;
  created_at: string;
}

export default function RiderCancelRequestsPage() {
  const [items, setItems] = useState<CancelReq[]>([]);
  const [jobId, setJobId] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<CancelReq[]>("/rider/cancel-requests").then((r) => setItems(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function submitCancel(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch(`/rider/jobs/${jobId.trim()}/cancel-request`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      setJobId("");
      setReason("");
      setMsg("Cancel request submitted for admin approval.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to submit cancel request");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title="Request to Cancel" eyebrow="Deliveries" navItems={riderLinks}>
      <div className="space-y-6">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submit Cancellation Request</CardTitle>
            <CardDescription>Request admin approval to cancel an assigned or picked-up delivery.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitCancel} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Job UUID" value={jobId} onChange={(e) => setJobId(e.target.value)} required />
              <Input placeholder="Reason (e.g. Customer unreachable)" value={reason} onChange={(e) => setReason(e.target.value)} required />
              <Button type="submit">Request Cancel</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No cancel requests yet.</TableCell></TableRow>
                ) : (
                  items.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.order_number}</TableCell>
                      <TableCell className="text-xs">{c.reason}</TableCell>
                      <TableCell><Badge variant="secondary">{c.status}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleString()}</TableCell>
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
