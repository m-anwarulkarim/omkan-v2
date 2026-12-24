"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface SearchHit {
  id: string;
  name: string;
  slug: string;
}

function SearchResultsInner() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const [tier, setTier] = useState("local");
  const [local, setLocal] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q.trim()) return;
    setLoading(true);
    apiFetch<{ tier: string; local: SearchHit[] }>(`/search?q=${encodeURIComponent(q)}`)
      .then((res) => {
        setTier(res.data.tier);
        setLocal(res.data.local ?? []);
      })
      .catch(() => setLocal([]))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Search Results {q ? `for "${q}"` : ""}</h1>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          Tier: {tier}
        </span>
      </div>
      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Searching across local & Kazi global catalog...</p>
      ) : local.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No matching products found.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {local.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-500 dark:border-slate-800 dark:bg-slate-950"
            >
              <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
              <p className="mt-1 text-xs text-slate-500">View product →</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <>
      <StoreHeader />
      <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading search...</div>}>
        <SearchResultsInner />
      </Suspense>
      <StoreFooter />
    </>
  );
}
