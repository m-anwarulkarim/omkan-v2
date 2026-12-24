"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProductCardItem } from "./FeaturedProductsSection";

export function ProductShelfSection({
  title,
  subtitle,
  viewAllHref,
  products,
  emptyText,
}: {
  title: string;
  subtitle: string;
  viewAllHref: string;
  products: ProductCardItem[];
  emptyText: string;
}) {
  const items = products.slice(0, 8);
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href={viewAllHref} className="inline-flex items-center gap-1">View All <ArrowRight size={14} /></Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">{emptyText}</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`}>
              <Card className="h-full transition hover:border-emerald-500">
                <CardHeader className="pb-2">
                  <CardTitle className="line-clamp-2 text-sm">{p.name}</CardTitle>
                  <CardDescription className="text-xs">{p.slug}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm font-bold text-emerald-600">
                  {p.price_minor ? `${(p.price_minor / 100).toFixed(2)} ${p.currency ?? "BDT"}` : "View Product"}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
