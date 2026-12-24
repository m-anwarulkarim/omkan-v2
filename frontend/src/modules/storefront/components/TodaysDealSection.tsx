"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProductCardItem } from "./FeaturedProductsSection";

export function TodaysDealSection({ products }: { products: ProductCardItem[] }) {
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
          {items.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`}>
              <Card className="h-full transition hover:border-amber-500">
                <CardHeader className="pb-2">
                  <CardTitle className="line-clamp-2 text-sm">{p.name}</CardTitle>
                  <CardDescription className="text-xs">{p.slug}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm font-bold text-amber-600">
                  {p.price_minor ? `${(p.price_minor / 100).toFixed(2)} ${p.currency ?? "BDT"}` : "View Deal"}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
