"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

export default function SourcingProductPage() {
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState("Global Sourcing Item");
  const [priceMinor, setPriceMinor] = useState("2500");
  const [qty, setQty] = useState("1");
  const [msg, setMsg] = useState<string | null>(null);

  async function orderSourcing(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ id: string }>("/account/sourcing/orders", {
        method: "POST",
        body: JSON.stringify({
          external_item_id: id ?? "ext-item",
          title,
          currency: "GBP",
          price_minor: Number(priceMinor),
          quantity: Number(qty),
        }),
      });
      setMsg(`Sourcing order created (#${res.data.id.slice(0, 8)})`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Sourcing order failed");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Global Sourcing Product ({id})</CardTitle>
            <Badge variant="secondary">Kazi Tier 3</Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={orderSourcing} className="grid gap-3 sm:grid-cols-3">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item title" required />
              <Input type="number" value={priceMinor} onChange={(e) => setPriceMinor(e.target.value)} placeholder="Price (minor)" required />
              <Input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" required />
              <Button type="submit" className="sm:col-span-3">Place Sourcing Order</Button>
            </form>
            {msg && <p className="mt-3 text-xs font-medium text-emerald-600">{msg}</p>}
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
