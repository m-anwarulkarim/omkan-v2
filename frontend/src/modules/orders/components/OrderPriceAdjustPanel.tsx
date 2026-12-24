"use client";

import { useState } from "react";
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
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Order Price Adjustments ({currency})</h3>
      {(role === "seller" || role === "admin") && (
        <form onSubmit={submitAdjustment} className="mt-3 grid gap-2 sm:grid-cols-3">
          <input
            type="number"
            step="0.01"
            placeholder="± Amount (e.g. -50 or 20)"
            value={deltaMajor}
            onChange={(e) => setDeltaMajor(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            placeholder="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900"
          >
            {busy ? "Saving..." : "Apply Adjustment"}
          </button>
        </form>
      )}
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      <div className="mt-3 space-y-2">
        {adjustments.length === 0 ? (
          <p className="text-xs text-slate-500">No price adjustments recorded.</p>
        ) : (
          adjustments.map((adj) => (
            <div key={adj.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-2.5 text-xs dark:border-slate-800">
              <div>
                <span className="font-semibold">{adj.delta_minor > 0 ? `+${(adj.delta_minor / 100).toFixed(2)}` : (adj.delta_minor / 100).toFixed(2)} {currency}</span>
                <span className="ml-2 text-slate-500">({adj.adjusted_by_role}) — {adj.reason}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">{adj.status}</span>
                {role === "customer" && adj.status === "pending_approval" && (
                  <>
                    <button type="button" onClick={() => respond(adj.id, "approve")} className="rounded bg-emerald-600 px-2 py-0.5 text-white">Approve</button>
                    <button type="button" onClick={() => respond(adj.id, "reject")} className="rounded bg-rose-600 px-2 py-0.5 text-white">Reject</button>
                  </>
                )}
                {role === "admin" && adj.status === "applied" && (
                  <button type="button" onClick={() => revert(adj.id)} className="rounded border border-slate-300 px-2 py-0.5 dark:border-slate-700">Revert</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
