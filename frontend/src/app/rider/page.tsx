"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

interface RiderJob {
  id: string;
  order_id: string;
  status: string;
}

export default function RiderDashboardPage() {
  const [jobs, setJobs] = useState<RiderJob[]>([]);
  const [finance, setFinance] = useState<{ cod_unsettled_minor: number; total_earned_minor: number }>({
    cod_unsettled_minor: 0,
    total_earned_minor: 0,
  });
  const [payoutAmt, setPayoutAmt] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<RiderJob[]>("/rider/jobs").then((r) => setJobs(r.data ?? [])).catch(() => {});
    apiFetch<{ cod_unsettled_minor: number; total_earned_minor: number }>("/rider/finance")
      .then((r) => setFinance(r.data))
      .catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function act(jobId: string, action: "accept" | "pickup" | "on-the-way" | "deliver") {
    await apiFetch(`/rider/jobs/${jobId}/${action}`, { method: "POST" }).catch(() => {});
    load();
  }

  async function requestPayout(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const val = Number(payoutAmt);
    if (!Number.isFinite(val) || val <= 0) return;
    try {
      await apiFetch("/rider/payouts", {
        method: "POST",
        body: JSON.stringify({ amount_minor: Math.round(val * 100), currency: "BDT" }),
      });
      setMsg("Payout requested.");
      setPayoutAmt("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Payout request failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title="Delivery Jobs & Earnings" eyebrow="Rider Workspace" navItems={riderLinks}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">Total Earned</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">{(finance.total_earned_minor / 100).toFixed(2)} BDT</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">COD Unsettled</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold text-amber-600">{(finance.cod_unsettled_minor / 100).toFixed(2)} BDT</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-slate-500">Request Payout</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={requestPayout} className="flex gap-2">
                <Input type="number" step="0.01" placeholder="Amount" value={payoutAmt} onChange={(e) => setPayoutAmt(e.target.value)} />
                <Button type="submit" size="sm">Request</Button>
              </form>
              {msg && <p className="mt-1 text-xs text-emerald-600">{msg}</p>}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-sm">Assigned & Available Jobs</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {jobs.length === 0 ? (
              <p className="text-xs text-slate-500">No delivery jobs available.</p>
            ) : (
              jobs.map((j) => (
                <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs">
                  <div>
                    <span className="font-mono font-semibold">{j.id.slice(0, 8)}</span>
                    <Badge variant="secondary" className="ml-2">{j.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {j.status === "unassigned" && <Button size="sm" onClick={() => act(j.id, "accept")}>Accept</Button>}
                    {j.status === "assigned" && <Button size="sm" onClick={() => act(j.id, "pickup")}>Pick Up</Button>}
                    {j.status === "picked_up" && <Button size="sm" onClick={() => act(j.id, "on-the-way")}>On the Way</Button>}
                    {j.status === "on_the_way" && <Button size="sm" onClick={() => act(j.id, "deliver")}>Deliver</Button>}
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
