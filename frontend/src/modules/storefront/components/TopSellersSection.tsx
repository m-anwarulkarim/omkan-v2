"use client";

import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function TopSellersSection() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-emerald-600" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">Top Sellers</h2>
            <p className="text-xs text-muted-foreground">Verified merchant shops with fast fulfillment.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/shops" className="inline-flex items-center gap-1">All Shops <ArrowRight size={14} /></Link>
        </Button>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-between gap-3 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold">Explore Verified Stores</p>
            <p className="text-xs text-muted-foreground">Shop directly from trusted local and international sellers.</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/shops">Visit Shops Directory</Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
