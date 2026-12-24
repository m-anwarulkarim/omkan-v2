"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface PublicProduct {
  id: string;
  name: string;
  slug: string;
  currency?: string;
  price_minor?: number;
}

export function PublicProductCollection({
  title,
  subtitle,
  emptyText,
}: {
  title: string;
  subtitle: string;
  emptyText: string;
}) {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    apiFetch<PublicProduct[]>("/catalog/products")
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
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="h-full transition hover:border-emerald-500">
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-2 text-sm">{p.name}</CardTitle>
                    <CardDescription className="text-xs">{p.slug}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm font-bold text-emerald-600">
                    {p.price_minor ? `${(p.price_minor / 100).toFixed(2)} ${p.currency ?? "BDT"}` : "View details"}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
