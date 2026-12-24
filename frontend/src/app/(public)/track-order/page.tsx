"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function TrackOrderSearchPage() {
  const router = useRouter();
  const [orderId, setOrderId] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = orderId.trim();
    if (!id) return;
    router.push(`/orders/track/${encodeURIComponent(id)}`);
  }

  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <main className="mx-auto max-w-xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Track Your Order</CardTitle>
            <CardDescription>Enter your order ID or order number to check live delivery status.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                placeholder="e.g. ORD-2026-0001 or Order UUID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
              />
              <Button type="submit">Track</Button>
            </form>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </div>
  );
}
