"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { ProductCard, type ProductCardData } from "./ProductCard";

export function PublicProductCollection({
  title,
  subtitle,
  emptyText,
}: {
  title: string;
  subtitle: string;
  emptyText: string;
}) {
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    apiFetch<ProductCardData[]>("/catalog/products")
      .then((r) => setProducts(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>

        {products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              {loaded ? emptyText : "Loading products..."}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
