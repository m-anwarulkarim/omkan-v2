"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";
import { OrderPriceAdjustPanel } from "@/modules/orders/components/OrderPriceAdjustPanel";

interface OrderDetail {
  id: string;
  order_number: string;
  status: string;
  fulfillment_status: string;
  currency: string;
  total_minor: number;
}

export default function TrackOrderPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);

  function loadOrder() {
    if (!id) return;
    apiFetch<OrderDetail>(`/account/orders/${id}`).then((r) => setOrder(r.data)).catch(() => setOrder(null));
  }

  useEffect(() => {
    loadOrder();
  }, [id]);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl space-y-6 px-4 py-8">
        <h1 className="text-2xl font-bold">Order Tracking</h1>
        {!order ? (
          <p className="text-sm text-slate-500">Order details unavailable or sign in required.</p>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-sm font-semibold">Order #{order.order_number}</p>
              <p className="mt-1 text-xs text-slate-500">
                Status: <strong>{order.status}</strong> · Fulfillment: <strong>{order.fulfillment_status}</strong> · Total: <strong>{(order.total_minor / 100).toFixed(2)} {order.currency}</strong>
              </p>
            </div>
            <OrderPriceAdjustPanel orderId={order.id} role="customer" currency={order.currency} adjustments={[]} onUpdated={loadOrder} />
          </>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
