"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard, type ProductCardData } from "./ProductCard";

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
  products: ProductCardData[];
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
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
