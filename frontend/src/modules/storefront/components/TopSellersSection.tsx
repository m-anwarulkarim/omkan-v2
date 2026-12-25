"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SellerCard } from "@/modules/storefront/types";
import { assetUrl } from "@/modules/storefront/types";

export function TopSellersSection({ sellers }: { sellers: SellerCard[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    scrollRef.current?.scrollBy({ left: dir * 180, behavior: "smooth" });
  }

  if (sellers.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold">Top Sellers</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="rounded-full border p-1.5 transition hover:bg-muted"
              aria-label="Scroll left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="rounded-full border p-1.5 transition hover:bg-muted"
              aria-label="Scroll right"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/shops" className="inline-flex items-center gap-1 text-xs">
              All Shops <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {sellers.map((s) => (
          <Link
            key={s.id}
            href={`/shop/${s.slug}`}
            className="flex w-[150px] shrink-0 flex-col items-center rounded-xl border bg-card p-4 text-center transition hover:shadow-md"
          >
            <div className="flex h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-full border-2 bg-muted">
              {s.logo_url ? (
                <img
                  src={assetUrl(s.logo_url) ?? ""}
                  alt={s.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store className="h-10 w-10 text-muted-foreground/40" />
              )}
            </div>
            <span className="mt-3 line-clamp-1 text-sm font-semibold">{s.name}</span>
            <div className="mt-1 flex items-center gap-1 text-xs text-amber-500">
              <Star className="h-3 w-3 fill-amber-400" />
              <span>{s.rating?.toFixed(1) ?? "New"}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {s.review_count} {s.review_count === 1 ? "review" : "reviews"}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
