"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface Address {
  id: string;
  recipient_name: string;
  line1: string;
}

export default function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "wallet" | "online">("cod");
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const [totalMinor, setTotalMinor] = useState<number>(0);
  const [currency, setCurrency] = useState("BDT");
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Address[]>("/account/addresses")
      .then((res) => {
        const list = res.data ?? [];
        setAddresses(list);
        if (list.length) setAddressId(list[0].id);
      })
      .catch(() => {});
  }, []);

  async function createQuote() {
    if (!addressId) return;
    setResultMsg(null);
    try {
      const res = await apiFetch<{ id: string; total_minor: number; currency: string }>("/account/checkout/quotes", {
        method: "POST",
        body: JSON.stringify({ address_id: addressId }),
      });
      setQuoteId(res.data.id);
      setTotalMinor(res.data.total_minor);
      setCurrency(res.data.currency);
    } catch (err) {
      setResultMsg(err instanceof Error ? err.message : "Quote failed");
    }
  }

  async function placeOrder() {
    if (!quoteId) return;
    setResultMsg(null);
    try {
      const idempotencyKey = `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const res = await apiFetch<{ id: string; orders: { order_number: string }[] }>("/account/checkout/orders", {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ quote_id: quoteId, payment_method: paymentMethod }),
      });
      setResultMsg(`Order placed! Group ${res.data.id} (${res.data.orders.map((o) => o.order_number).join(", ")})`);
    } catch (err) {
      setResultMsg(err instanceof Error ? err.message : "Order submit failed");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">1. Shipping Address</p>
            <div className="mt-2 space-y-2">
              {addresses.map((a) => (
                <label key={a.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
                  <input type="radio" name="addr" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                  <span>{a.recipient_name} — {a.line1}</span>
                </label>
              ))}
            </div>
            <button type="button" onClick={createQuote} className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
              Calculate Quote
            </button>
          </div>

          {quoteId && (
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-sm font-semibold">Quoted Total: {(totalMinor / 100).toFixed(2)} {currency}</p>
              <div className="mt-3 flex gap-3 text-sm">
                {(["cod", "wallet", "online"] as const).map((m) => (
                  <label key={m} className="flex items-center gap-1.5">
                    <input type="radio" name="pm" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                    <span className="uppercase">{m}</span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={placeOrder} className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                Confirm & Place Order
              </button>
            </div>
          )}
          {resultMsg && <p className="text-xs font-medium text-emerald-600">{resultMsg}</p>}
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
