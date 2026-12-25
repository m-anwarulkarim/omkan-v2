"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { FlashDeal } from "@/modules/storefront/types";
import { assetUrl, formatPrice } from "@/modules/storefront/types";

type FlashDealsProps = {
  deal: FlashDeal;
  bgColor?: string;
};

function useCountdown(endsAt: string) {
  const [remaining, setRemaining] = useState(() => calcRemaining(endsAt));

  useEffect(() => {
    const id = setInterval(() => setRemaining(calcRemaining(endsAt)), 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return remaining;
}

function calcRemaining(endsAt: string) {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s, expired: diff <= 0 };
}

export function FlashDealsSection({ deal, bgColor }: FlashDealsProps) {
  const countdown = useCountdown(deal.ends_at);
  const scrollRef = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    scrollRef.current?.scrollBy({ left: dir * 220, behavior: "smooth" });
  }

  if (countdown.expired) return null;

  return (
    <section
      className="overflow-hidden rounded-xl p-4 sm:p-6"
      style={{ backgroundColor: bgColor ?? "#c5281c" }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-300" />
          <h2 className="text-lg font-bold text-white">{deal.title}</h2>
          <Badge className="bg-yellow-400 text-black hover:bg-yellow-300">LIVE</Badge>
        </div>
        <div className="flex items-center gap-1.5 text-white">
          {[
            { label: "Days", value: countdown.d },
            { label: "Hrs", value: countdown.h },
            { label: "Min", value: countdown.m },
            { label: "Sec", value: countdown.s },
          ].map((t) => (
            <div key={t.label} className="flex flex-col items-center">
              <span className="rounded bg-black/30 px-2 py-1 text-lg font-bold tabular-nums">
                {String(t.value).padStart(2, "0")}
              </span>
              <span className="mt-0.5 text-[10px] uppercase">{t.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => scroll(-1)}
            className="rounded-full bg-white/20 p-1.5 text-white transition hover:bg-white/30"
            aria-label="Scroll left"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            className="rounded-full bg-white/20 p-1.5 text-white transition hover:bg-white/30"
            aria-label="Scroll right"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        {deal.banner_url && (
          <div className="hidden w-[200px] shrink-0 overflow-hidden rounded-lg lg:block">
            <img
              src={assetUrl(deal.banner_url) ?? ""}
              alt={deal.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div ref={scrollRef} className="flex flex-1 gap-3 overflow-x-auto scrollbar-none">
          {deal.products.map((p) => {
            const discountedPrice =
              p.discount_type === "percent" && p.discount_percent
                ? Math.round(p.price_minor * (1 - p.discount_percent / 100))
                : p.discount_type === "fixed" && p.discount_minor
                  ? p.price_minor - p.discount_minor
                  : p.price_minor;

            return (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group flex w-[170px] shrink-0 flex-col overflow-hidden rounded-lg bg-white transition hover:shadow-lg"
              >
                <div className="relative aspect-square bg-muted">
                  {p.thumbnail_url ? (
                    <img
                      src={assetUrl(p.thumbnail_url) ?? ""}
                      alt={p.name}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl text-muted-foreground/40">?</div>
                  )}
                  {p.discount_percent && (
                    <Badge className="absolute left-1 top-1 bg-rose-600 text-[10px] text-white hover:bg-rose-600">
                      -{Math.round(p.discount_percent)}%
                    </Badge>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-2">
                  <span className="line-clamp-2 text-xs font-medium text-gray-800">{p.name}</span>
                  <div className="mt-auto pt-1">
                    <span className="text-sm font-bold text-rose-600">{formatPrice(discountedPrice, p.currency)}</span>
                    {discountedPrice < p.price_minor && (
                      <span className="ml-1 text-xs text-gray-400 line-through">{formatPrice(p.price_minor, p.currency)}</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
