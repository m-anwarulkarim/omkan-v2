"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface ClassifiedListing {
  id: string;
  title: string;
  price_minor: number;
  currency: string;
  status: string;
}

export default function ClassifiedPage() {
  const [listings, setListings] = useState<ClassifiedListing[]>([]);

  useEffect(() => {
    apiFetch<ClassifiedListing[]>("/catalog/classified").then((r) => setListings(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold">Classified Marketplace</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {listings.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No published classified listings yet.</p>
          ) : (
            listings.map((l) => (
              <Card key={l.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm">{l.title}</CardTitle>
                  <Badge variant="secondary">{l.status}</Badge>
                </CardHeader>
                <CardContent className="text-sm font-semibold">
                  {(l.price_minor / 100).toFixed(2)} {l.currency}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
