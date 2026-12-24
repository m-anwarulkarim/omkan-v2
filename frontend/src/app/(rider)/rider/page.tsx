"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface RiderOverview {
  assigned_count: number;
  picked_up_count: number;
  on_the_way_count: number;
  delivered_count: number;
  cancelled_count: number;
  cod_unsettled_minor: number;
  total_collected_minor: number;
  total_earned_minor: number;
}

interface RiderJob {
  id: string;
  order_id: string;
  order_number: string;
  status: string;
}

export default function RiderDashboardPage() {
  const [overview, setOverview] = useState<RiderOverview | null>(null);
  const [jobs, setJobs] = useState<RiderJob[]>([]);

  function load() {
    apiFetch<RiderOverview>("/rider/overview").then((r) => setOverview(r.data)).catch(() => {});
    apiFetch<RiderJob[]>("/rider/jobs").then((r) => setJobs(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function act(jobId: string, action: "accept" | "pickup" | "on-the-way" | "deliver") {
    await apiFetch(`/rider/jobs/${jobId}/${action}`, { method: "POST" }).catch(() => {});
    load();
  }

  const fmt = (minor?: number) => `৳${((minor ?? 0) / 100).toLocaleString("en-BD", { minimumFractionDigits: 2 })}`;

  return (
    <RoleSidebarShell roleLabel="Rider" title="Rider Dashboard" eyebrow="Delivery Workspace" navItems={riderLinks}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Completed Delivery</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold text-emerald-600">{overview?.delivered_count ?? 0}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Active Deliveries</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(overview?.assigned_count ?? 0) + (overview?.picked_up_count ?? 0) + (overview?.on_the_way_count ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {overview?.assigned_count ?? 0} assigned · {overview?.on_the_way_count ?? 0} on the way
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Total Collection</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{fmt(overview?.total_collected_minor)}</div>
              <p className="text-xs text-amber-600">Unsettled: {fmt(overview?.cod_unsettled_minor)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Total Earnings</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">{fmt(overview?.total_earned_minor)}</CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Delivery Jobs</CardTitle>
              <CardDescription>Accept available jobs or update active delivery milestones.</CardDescription>
            </div>
            <Button size="sm" variant="outline" asChild>
              <Link href="/rider/deliveries?status=assigned">View All Deliveries</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {jobs.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">No delivery jobs available right now.</p>
            ) : (
              jobs.slice(0, 8).map((j) => (
                <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">{j.order_number || j.id.slice(0, 8)}</span>
                    <Badge variant="secondary">{j.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {j.status === "unassigned" && <Button size="sm" onClick={() => act(j.id, "accept")}>Accept</Button>}
                    {j.status === "assigned" && <Button size="sm" onClick={() => act(j.id, "pickup")}>Pick Up</Button>}
                    {j.status === "picked_up" && <Button size="sm" onClick={() => act(j.id, "on-the-way")}>On the Way</Button>}
                    {j.status === "on_the_way" && <Button size="sm" onClick={() => act(j.id, "deliver")}>Mark Delivered</Button>}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
