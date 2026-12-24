"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface BrandCardItem {
  id: string;
  name: string;
  slug: string;
}

export function TopBrandsSection({ brands }: { brands: BrandCardItem[] }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Top Brands</h2>
          <p className="text-xs text-muted-foreground">Shop authentic products from leading brands.</p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/brands" className="inline-flex items-center gap-1">All Brands <ArrowRight size={14} /></Link>
        </Button>
      </div>
      {brands.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">Featured brands will appear here once added.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.slice(0, 12).map((b) => (
            <Link key={b.id} href={`/products?brand=${encodeURIComponent(b.slug)}`}>
              <Card className="transition hover:border-emerald-500">
                <CardContent className="truncate py-4 text-center text-sm font-semibold">
                  {b.name}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
