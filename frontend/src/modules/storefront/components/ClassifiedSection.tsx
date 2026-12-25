"use client";

import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClassifiedCard } from "@/modules/storefront/types";
import { assetUrl, formatPrice } from "@/modules/storefront/types";

function ConditionBadge({ condition }: { condition: string }) {
  const isNew = condition.toLowerCase() === "new";
  return (
    <span
      className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
        isNew ? "bg-emerald-600" : "bg-amber-600"
      }`}
    >
      {condition}
    </span>
  );
}

export function ClassifiedSection({
  items,
  bannerUrl,
}: {
  items: ClassifiedCard[];
  bannerUrl?: string | null;
}) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-rose-500" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">Classified Products</h2>
            <p className="text-xs text-muted-foreground">Local buyer-to-buyer listings and pre-owned deals.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/classified" className="inline-flex items-center gap-1">View Classifieds <ArrowRight size={14} /></Link>
        </Button>
      </div>
      <div className={`grid gap-4 ${bannerUrl ? "lg:grid-cols-[280px_1fr]" : ""}`}>
        {bannerUrl && (
          <Link href="/classified" className="hidden overflow-hidden rounded-xl lg:block">
            <img src={assetUrl(bannerUrl) ?? ""} alt="Classifieds" className="h-full w-full object-cover" />
          </Link>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, bannerUrl ? 4 : 8).map((item) => (
            <Link
              key={item.id}
              href={`/classified/${item.slug}`}
              className="group overflow-hidden rounded-xl border bg-card transition hover:shadow-md"
            >
              <div className="relative aspect-square bg-muted">
                {item.thumbnail_url && (
                  <img
                    src={assetUrl(item.thumbnail_url) ?? ""}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                )}
                <ConditionBadge condition={item.condition || "Used"} />
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                <p className="mt-1 text-sm font-bold text-rose-600">{formatPrice(item.price_minor, item.currency)}</p>
                {item.seller_name && (
                  <p className="truncate text-[11px] text-muted-foreground">{item.seller_name}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
