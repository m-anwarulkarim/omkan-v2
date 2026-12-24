"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface CartItem {
  variant_id: string;
  product_name: string;
  sku: string;
  quantity: number;
  price_minor: number;
  currency: string;
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function loadCart() {
    apiFetch<{ items: CartItem[] }>("/account/cart")
      .then((res) => setItems(res.data.items ?? []))
      .catch(() => setItems([]));
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function removeItem(variantId: string) {
    await apiFetch(`/account/cart/items/${variantId}`, { method: "DELETE" }).catch(() => {});
    loadCart();
  }

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ code: string; discount_minor: number }>("/account/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code: coupon.trim() }),
      });
      setMsg(`Coupon ${res.data.code} applied (-${(res.data.discount_minor / 100).toFixed(2)})`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Coupon failed");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold">Shopping Cart</h1>
        {items.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Your cart is empty.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {items.map((it) => (
              <div key={it.variant_id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <div>
                  <p className="font-semibold">{it.product_name}</p>
                  <p className="text-xs text-slate-500">SKU: {it.sku} · Qty: {it.quantity}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold">{((it.price_minor * it.quantity) / 100).toFixed(2)} {it.currency}</span>
                  <button type="button" onClick={() => removeItem(it.variant_id)} className="text-xs text-rose-600 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <form onSubmit={applyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="Coupon code"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900">
                Apply Coupon
              </button>
            </form>
            {msg && <p className="text-xs font-medium text-emerald-600">{msg}</p>}

            <div className="flex justify-end">
              <Link href="/checkout" className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                Proceed to Checkout →
              </Link>
            </div>
          </div>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
