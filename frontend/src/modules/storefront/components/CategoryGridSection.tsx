"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FeaturedCategory } from "@/modules/storefront/types";
import { assetUrl } from "@/modules/storefront/types";

export function CategoryGridSection({ categories }: { categories: FeaturedCategory[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    scrollRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  }

  if (categories.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">Featured Categories</h2>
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
      </div>
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-2 scrollbar-none"
      >
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${encodeURIComponent(cat.slug)}`}
            className="flex shrink-0 flex-col items-center gap-2 text-center transition hover:opacity-80"
            style={{ width: 100 }}
          >
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-muted bg-muted">
              {cat.image_url ? (
                <img
                  src={assetUrl(cat.image_url) ?? ""}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-muted-foreground">
                  {cat.name.charAt(0)}
                </span>
              )}
            </div>
            <span className="line-clamp-2 text-xs font-medium">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
