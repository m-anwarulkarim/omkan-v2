"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

export default function TodaysDealPage() {
  const [products, setProducts] = useState<{ id: string; name: string; slug: string }[]>([]);

  useEffect(() => {
    apiFetch<{ id: string; name: string; slug: string }[]>("/catalog/products")
      .then((r) => setProducts(r.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Today&apos;s Deals</h1>
          <Badge>Curated</Badge>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {products.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No Today&apos;s Deals available yet.</p>
          ) : (
            products.slice(0, 12).map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="transition hover:border-emerald-500">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">{p.name}</CardTitle></CardHeader>
                  <CardContent className="text-xs text-emerald-600">View offer →</CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
