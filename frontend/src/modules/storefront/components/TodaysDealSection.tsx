"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard, type ProductCardData } from "./ProductCard";

export function TodaysDealSection({ products }: { products: ProductCardData[] }) {
  const items = products.slice(0, 4);
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">Today&apos;s Deal</h2>
            <p className="text-xs text-muted-foreground">Limited-time daily deals across top categories.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/todays-deal" className="inline-flex items-center gap-1">View All <ArrowRight size={14} /></Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">Today&apos;s deals will appear here once products are published.</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
