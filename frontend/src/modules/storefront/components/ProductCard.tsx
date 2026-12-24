"use client";

import Link from "next/link";
import { useState } from "react";
import { GitCompareArrows, Heart, ImageIcon, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price_minor?: number;
  currency?: string;
  discount_percent?: number;
  rating?: number;
  image_url?: string;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const [wishlisted, setWishlisted] = useState(false);

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlisted) {
        await apiFetch(`/account/wishlist/${product.id}`, { method: "DELETE" });
        setWishlisted(false);
      } else {
        await apiFetch("/account/wishlist", {
          method: "POST",
          body: JSON.stringify({ product_id: product.id }),
        });
        setWishlisted(true);
      }
    } catch {
      // ignore if guest
    }
  }

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition hover:border-emerald-500 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square w-full overflow-hidden bg-muted">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
            <ImageIcon className="h-10 w-10" />
          </div>
        )}

        {product.discount_percent ? (
          <Badge className="absolute left-2 top-2 bg-rose-600 text-white hover:bg-rose-600">
            -{product.discount_percent}%
          </Badge>
        ) : null}

        <div className="absolute right-2 top-2 flex flex-col gap-1.5 opacity-95">
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="h-7 w-7 rounded-full shadow-sm"
            onClick={toggleWishlist}
            aria-label="Toggle wishlist"
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="h-7 w-7 rounded-full shadow-sm"
            asChild
            aria-label="Compare"
          >
            <Link href="/compare" onClick={(e) => e.stopPropagation()}>
              <GitCompareArrows className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </Link>

      <CardHeader className="flex-1 space-y-1 p-3 pb-1">
        <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-semibold hover:text-emerald-600">
          {product.name}
        </Link>
        <div className="flex items-center gap-1 text-xs text-amber-500">
          <Star className="h-3 w-3 fill-amber-400" />
          <span className="text-muted-foreground">{(product.rating ?? 4.8).toFixed(1)}</span>
        </div>
      </CardHeader>

      <CardContent className="px-3 pb-2 pt-0">
        <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
          {product.price_minor
            ? `${(product.price_minor / 100).toFixed(2)} ${product.currency ?? "BDT"}`
            : "View Price"}
        </div>
      </CardContent>

      <CardFooter className="p-3 pt-0">
        <Button size="sm" variant="outline" className="w-full text-xs" asChild>
          <Link href={`/products/${product.slug}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
