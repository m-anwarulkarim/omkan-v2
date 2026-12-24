"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface Brand {
  id: string;
  name: string;
  slug: string;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);

  useEffect(() => {
    apiFetch<Brand[]>("/catalog/brands").then((r) => setBrands(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-bold">All Brands</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No brands available yet.</p>
          ) : (
            brands.map((b) => (
              <Link key={b.id} href={`/products?brand=${encodeURIComponent(b.slug)}`}>
                <Card className="h-full transition hover:border-emerald-500">
                  <CardHeader className="pb-1"><CardTitle className="text-sm">{b.name}</CardTitle></CardHeader>
                  <CardContent className="text-xs text-slate-500">Explore →</CardContent>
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
