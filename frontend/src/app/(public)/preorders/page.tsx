"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface PreorderCampaign {
  id: string;
  product_id: string;
  deposit_minor: number;
  currency: string;
  release_at: string;
  status: string;
}

export default function PreordersPage() {
  const [campaigns, setCampaigns] = useState<PreorderCampaign[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<PreorderCampaign[]>("/catalog/preorders").then((r) => setCampaigns(r.data ?? [])).catch(() => {});
  }, []);

  async function reserve(campaignId: string) {
    setMsg(null);
    try {
      await apiFetch("/account/preorders", {
        method: "POST",
        body: JSON.stringify({ campaign_id: campaignId, quantity: 1 }),
      });
      setMsg("Pre-order reserved!");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Pre-order failed (sign in required)");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold">Pre-Order Campaigns</h1>
        {msg && <p className="mt-2 text-xs font-medium text-emerald-600">{msg}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {campaigns.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No active pre-order campaigns right now.</p>
          ) : (
            campaigns.map((c) => (
              <Card key={c.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-mono">{c.product_id.slice(0, 8)}</CardTitle>
                  <Badge>{c.status}</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p>Deposit: <strong>{(c.deposit_minor / 100).toFixed(2)} {c.currency}</strong></p>
                  <p className="text-slate-500">Release: {new Date(c.release_at).toLocaleDateString()}</p>
                  <Button size="sm" onClick={() => reserve(c.id)}>Reserve Now</Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
