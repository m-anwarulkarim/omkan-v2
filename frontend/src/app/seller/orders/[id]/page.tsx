"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";
import { OrderPriceAdjustPanel } from "@/modules/orders/components/OrderPriceAdjustPanel";

interface SellerOrderDetail {
  id: string;
  order_number: string;
  status: string;
  currency: string;
  total_minor: number;
}

export default function SellerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<SellerOrderDetail | null>(null);
  const [status, setStatus] = useState("confirmed");

  function load() {
    if (!id) return;
    apiFetch<SellerOrderDetail>(`/seller/orders/${id}`).then((r) => setOrder(r.data)).catch(() => {});
  }

  useEffect(() => {
    load();
  }, [id]);

  async function updateStatus() {
    if (!id) return;
    await apiFetch(`/seller/orders/${id}/status`, { method: "POST", body: JSON.stringify({ status }) }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Order Details" eyebrow="Merchant Fulfillment" navItems={sellerLinks}>
      {!order ? (
        <p className="text-sm text-slate-500">Loading order...</p>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Order #{order.order_number}</CardTitle>
              <Badge>{order.status}</Badge>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="packed">Packed</SelectItem>
                  <SelectItem value="ready_to_ship">Ready to Ship</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={updateStatus}>Update Status</Button>
            </CardContent>
          </Card>

          <OrderPriceAdjustPanel orderId={order.id} role="seller" currency={order.currency} adjustments={[]} onUpdated={load} />
        </div>
      )}
    </RoleSidebarShell>
  );
}
