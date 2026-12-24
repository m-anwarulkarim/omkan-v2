"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";
import { OrderPriceAdjustPanel } from "@/modules/orders/components/OrderPriceAdjustPanel";

interface OrderDetail {
  id: string;
  order_number: string;
  status: string;
  fulfillment_status: string;
  currency: string;
  total_minor: number;
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [nextStatus, setNextStatus] = useState("confirmed");
  const [riderId, setRiderId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    if (!id) return;
    apiFetch<OrderDetail>(`/admin/orders/${id}`).then((r) => setOrder(r.data)).catch(() => {});
  }

  useEffect(() => {
    load();
  }, [id]);

  async function updateStatus() {
    if (!id) return;
    setMsg(null);
    try {
      await apiFetch(`/admin/orders/${id}/status`, { method: "POST", body: JSON.stringify({ status: nextStatus }) });
      setMsg(`Order status updated to ${nextStatus}.`);
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function assignRider(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !riderId.trim()) return;
    setMsg(null);
    try {
      await apiFetch(`/admin/orders/${id}/assign-rider`, { method: "POST", body: JSON.stringify({ rider_id: riderId.trim() }) });
      setMsg("Rider assigned.");
      setRiderId("");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to assign rider");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Order Control" eyebrow="Admin Operations" navItems={adminLinks}>
      {!order ? (
        <p className="text-sm text-slate-500">Loading order...</p>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Order #{order.order_number}</CardTitle>
              <Badge>{order.status}</Badge>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Select value={nextStatus} onValueChange={setNextStatus}>
                  <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="packed">Packed</SelectItem>
                    <SelectItem value="ready_to_ship">Ready to Ship</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={updateStatus}>Update Status</Button>
              </div>
              <form onSubmit={assignRider} className="flex items-center gap-2">
                <Input placeholder="Rider UUID" value={riderId} onChange={(e) => setRiderId(e.target.value)} />
                <Button type="submit" variant="outline">Assign Rider</Button>
              </form>
              {msg && <p className="col-span-full text-xs font-medium text-emerald-600">{msg}</p>}
            </CardContent>
          </Card>

          <OrderPriceAdjustPanel orderId={order.id} role="admin" currency={order.currency} adjustments={[]} onUpdated={load} />
        </div>
      )}
    </RoleSidebarShell>
  );
}
