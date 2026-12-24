"use client";

import Link from "next/link";
import { ArrowRight, Gavel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AuctionSection() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gavel className="h-5 w-5 text-violet-600" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">Auction Products</h2>
            <p className="text-xs text-muted-foreground">Bid live on limited-edition and high-demand listings.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/auctions" className="inline-flex items-center gap-1">View Auctions <ArrowRight size={14} /></Link>
        </Button>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-between gap-3 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold">Live Auction Marketplace</p>
            <p className="text-xs text-muted-foreground">Browse active auctions, place bids, and track winning items in your account.</p>
          </div>
          <Button asChild size="sm">
            <Link href="/auctions">Browse Live Bids</Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
