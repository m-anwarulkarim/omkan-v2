"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
}

export default function ProductsListingPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    apiFetch<ProductItem[]>("/catalog/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
  }, []);

  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : 0));

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">All Products</h1>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Filter products..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-48"
            />
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="name">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {filtered.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No products match your filter.</p>
          ) : (
            filtered.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="h-full transition hover:border-emerald-500">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">{p.name}</CardTitle></CardHeader>
                  <CardContent className="text-xs text-emerald-600">View product →</CardContent>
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
