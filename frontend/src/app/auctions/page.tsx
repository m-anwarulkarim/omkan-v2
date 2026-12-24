"use client";

import { useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

export default function AuctionsPage() {
  const [listingId, setListingId] = useState("");
  const [bidMajor, setBidMajor] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function placeBid(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const amount = Number(bidMajor);
    if (!listingId.trim() || !Number.isFinite(amount) || amount <= 0) return;
    try {
      await apiFetch(`/account/auctions/${listingId.trim()}/bid`, {
        method: "POST",
        body: JSON.stringify({ amount_minor: Math.round(amount * 100) }),
      });
      setMsg("Bid placed successfully.");
      setBidMajor("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Bid failed");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Live Auctions</h1>
          <Badge variant="secondary">Atomic Bidding</Badge>
        </div>
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-sm">Place a Bid</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={placeBid} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Auction Listing UUID" value={listingId} onChange={(e) => setListingId(e.target.value)} required />
              <Input type="number" step="0.01" placeholder="Bid Amount" value={bidMajor} onChange={(e) => setBidMajor(e.target.value)} required />
              <Button type="submit">Place Bid</Button>
            </form>
            {msg && <p className="mt-2 text-xs font-medium text-emerald-600">{msg}</p>}
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
