"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BrandCard } from "@/modules/storefront/types";
import { assetUrl } from "@/modules/storefront/types";

export function TopBrandsSection({ brands }: { brands: BrandCard[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    scrollRef.current?.scrollBy({ left: dir * 180, behavior: "smooth" });
  }

  if (brands.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tags className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold">Top Brands</h2>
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
            <Link href="/brands" className="inline-flex items-center gap-1 text-xs">
              All Brands <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {brands.map((b) => (
          <Link
            key={b.id}
            href={`/products?brand=${encodeURIComponent(b.slug)}`}
            className="flex w-[140px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center transition hover:shadow-md"
          >
            <div className="flex h-16 w-full items-center justify-center overflow-hidden">
              {b.logo_url ? (
                <img
                  src={assetUrl(b.logo_url) ?? ""}
                  alt={b.name}
                  className="max-h-16 max-w-full object-contain"
                />
              ) : (
                <span className="line-clamp-2 text-sm font-semibold">{b.name}</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
