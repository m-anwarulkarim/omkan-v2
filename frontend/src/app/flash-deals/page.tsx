"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface FlashDeal {
  id: string;
  slug: string;
  title: string;
  ends_at: string;
}

export default function FlashDealsPage() {
  const [deals, setDeals] = useState<FlashDeal[]>([]);

  useEffect(() => {
    apiFetch<{ flash_deals: FlashDeal[] }>("/marketing/storefront")
      .then((r) => setDeals(r.data?.flash_deals ?? []))
      .catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Flash Deals</h1>
          <Badge variant="destructive">Limited Time</Badge>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {deals.length === 0 ? (
            <p className="col-span-full text-sm text-slate-500">No active flash deals right now.</p>
          ) : (
            deals.map((d) => (
              <Link key={d.id} href={`/flash-deals/${d.slug}`}>
                <Card className="transition hover:border-emerald-500">
                  <CardHeader className="pb-2"><CardTitle className="text-base">{d.title}</CardTitle></CardHeader>
                  <CardContent className="text-xs text-slate-500">
                    Ends: {new Date(d.ends_at).toLocaleString()}
                  </CardContent>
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
