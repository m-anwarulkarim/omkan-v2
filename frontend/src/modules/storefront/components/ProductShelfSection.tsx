"use client";

import Link from "next/link";
import { ArrowRight, Clock, Flame, Gavel, Package, Sparkles, Star, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductCard as ProductCardType } from "@/modules/storefront/types";
import { assetUrl, formatPrice } from "@/modules/storefront/types";

const ICONS: Record<string, typeof Flame> = {
  flame: Flame,
  sparkles: Sparkles,
  "trending-up": TrendingUp,
  package: Package,
  clock: Clock,
  gavel: Gavel,
};

type ProductShelfProps = {
  title: string;
  icon?: string;
  products: ProductCardType[];
  viewAllHref?: string;
  bgColor?: string;
};

export function ProductShelfSection({ title, icon, products, viewAllHref, bgColor }: ProductShelfProps) {
  if (products.length === 0) return null;

  const Icon = icon ? ICONS[icon] : null;

  return (
    <section
      className="rounded-xl p-4 sm:p-5"
      style={bgColor ? { backgroundColor: bgColor } : undefined}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-5 w-5 text-emerald-600" />}
          <h2 className="text-lg font-bold">{title}</h2>
        </div>
        {viewAllHref && (
          <Button variant="outline" size="sm" asChild>
            <Link href={viewAllHref} className="inline-flex items-center gap-1 text-xs">
              View All <ArrowRight size={14} />
            </Link>
          </Button>
        )}
      </div>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {products.slice(0, 12).map((p) => (
          <ShelfProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

function ShelfProductCard({ product: p }: { product: ProductCardType }) {
  const hasDiscount = p.old_price_minor && p.old_price_minor > p.price_minor;
  const discountPct = hasDiscount ? Math.round(((p.old_price_minor! - p.price_minor) / p.old_price_minor!) * 100) : 0;

  return (
    <Link
      href={`/products/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card transition hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {p.thumbnail_url ? (
          <img
            src={assetUrl(p.thumbnail_url) ?? ""}
            alt={p.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl text-muted-foreground/30">?</div>
        )}
        {discountPct > 0 && (
          <Badge className="absolute left-1.5 top-1.5 bg-rose-600 text-[10px] text-white hover:bg-rose-600">
            -{discountPct}%
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <span className="line-clamp-2 text-xs font-medium leading-tight">{p.name}</span>
        {p.rating !== null && (
          <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-500">
            <Star className="h-3 w-3 fill-amber-400" />
            <span>{p.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({p.review_count})</span>
          </div>
        )}
        <div className="mt-auto pt-1.5">
          <span className="text-sm font-bold text-emerald-600">{formatPrice(p.price_minor, p.currency)}</span>
          {hasDiscount && (
            <span className="ml-1 text-[11px] text-muted-foreground line-through">
              {formatPrice(p.old_price_minor!, p.currency)}
            </span>
          )}
        </div>
        {p.shop_name && (
          <span className="mt-0.5 truncate text-[10px] text-muted-foreground">{p.shop_name}</span>
        )}
      </div>
    </Link>
  );
}
