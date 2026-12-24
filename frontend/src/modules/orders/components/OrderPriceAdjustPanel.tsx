"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

export interface PriceAdjustment {
  id: string;
  delta_minor: number;
  reason: string;
  adjusted_by_role: "merchant" | "admin";
  status: "applied" | "pending_approval" | "rejected" | "reverted";
  created_at: string;
}

interface Props {
  orderId: string;
  role: "customer" | "seller" | "admin";
  currency: string;
  adjustments: PriceAdjustment[];
  onUpdated?: () => void;
}

export function OrderPriceAdjustPanel({ orderId, role, currency, adjustments, onUpdated }: Props) {
  const [deltaMajor, setDeltaMajor] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitAdjustment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = Number(deltaMajor);
    if (!Number.isFinite(parsed) || parsed === 0 || reason.trim().length < 3) {
      setError("Enter a non-zero amount and a clear reason.");
      return;
    }
    setBusy(true);
    try {
      const endpoint = role === "admin" ? `/admin/orders/${orderId}/adjust-price` : `/seller/orders/${orderId}/adjust-price`;
      await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify({ delta_minor: Math.round(parsed * 100), reason: reason.trim() }),
      });
      setDeltaMajor("");
      setReason("");
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to adjust price");
    } finally {
      setBusy(false);
    }
  }

  async function respond(adjId: string, action: "approve" | "reject") {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/account/orders/${orderId}/adjustments/${adjId}/respond`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit decision");
    } finally {
      setBusy(false);
    }
  }

  async function revert(adjId: string) {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/admin/order-adjustments/${adjId}/revert`, { method: "POST" });
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revert adjustment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Order Price Adjustments ({currency})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {(role === "seller" || role === "admin") && (
          <form onSubmit={submitAdjustment} className="grid gap-2 sm:grid-cols-3">
            <Input
              type="number"
              step="0.01"
              placeholder="± Amount (e.g. -50 or 20)"
              value={deltaMajor}
              onChange={(e) => setDeltaMajor(e.target.value)}
            />
            <Input type="text" placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
            <Button type="submit" disabled={busy}>
              {busy ? "Saving..." : "Apply Adjustment"}
            </Button>
          </form>
        )}
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <div className="space-y-2">
          {adjustments.length === 0 ? (
            <p className="text-xs text-slate-500">No price adjustments recorded.</p>
          ) : (
            adjustments.map((adj) => (
              <div key={adj.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-xs">
                <div>
                  <span className="font-semibold">
                    {adj.delta_minor > 0 ? `+${(adj.delta_minor / 100).toFixed(2)}` : (adj.delta_minor / 100).toFixed(2)} {currency}
                  </span>
                  <span className="ml-2 text-slate-500">
                    ({adj.adjusted_by_role}) — {adj.reason}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{adj.status}</Badge>
                  {role === "customer" && adj.status === "pending_approval" && (
                    <>
                      <Button size="sm" variant="default" onClick={() => respond(adj.id, "approve")}>
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => respond(adj.id, "reject")}>
                        Reject
                      </Button>
                    </>
                  )}
                  {role === "admin" && adj.status === "applied" && (
                    <Button size="sm" variant="outline" onClick={() => revert(adj.id)}>
                      Revert
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
