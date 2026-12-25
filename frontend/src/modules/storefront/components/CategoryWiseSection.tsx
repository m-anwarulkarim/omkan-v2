"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CategoryProducts, ProductCard } from "@/modules/storefront/types";
import { assetUrl, formatPrice } from "@/modules/storefront/types";

function CategoryShelfCard({ product }: { product: ProductCard }) {
  const discounted = product.old_price_minor && product.old_price_minor > product.price_minor;
  const percentOff = discounted
    ? Math.round(((product.old_price_minor! - product.price_minor) / product.old_price_minor!) * 100)
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group w-[160px] shrink-0 overflow-hidden rounded-xl border bg-card transition hover:shadow-md"
    >
      <div className="relative aspect-square bg-muted">
        {product.thumbnail_url && (
          <img
            src={assetUrl(product.thumbnail_url) ?? ""}
            alt={product.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        )}
        {discounted && (
          <span className="absolute left-2 top-2 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
            -{percentOff}%
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-2 text-xs font-medium">{product.name}</p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-emerald-600">{formatPrice(product.price_minor, product.currency)}</span>
          {discounted && (
            <span className="text-[10px] text-muted-foreground line-through">
              {formatPrice(product.old_price_minor!, product.currency)}
            </span>
          )}
        </div>
        {product.rating != null && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-500">
            <Star className="h-3 w-3 fill-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

function CategoryShelf({ category }: { category: CategoryProducts }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    scrollRef.current?.scrollBy({ left: dir * 180, behavior: "smooth" });
  }

  if (category.products.length === 0) return null;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold">{category.category_name}</h3>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="rounded-full border p-1 transition hover:bg-muted"
              aria-label="Scroll left"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="rounded-full border p-1 transition hover:bg-muted"
              aria-label="Scroll right"
            >
              <ChevronRight size={14} />
            </button>
          </div>
          <Link
            href={`/categories/${category.category_slug}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
          >
            View All <ArrowRight size={12} />
          </Link>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {category.products.map((p) => (
          <CategoryShelfCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

export function CategoryWiseSection({ categories }: { categories: CategoryProducts[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="space-y-8">
      <div className="flex items-center gap-2">
        <LayoutGrid className="h-5 w-5 text-emerald-600" />
        <h2 className="text-lg font-bold">Shop by Category</h2>
      </div>
      {categories.map((c) => (
        <CategoryShelf key={c.category_id} category={c} />
      ))}
    </section>
  );
}
