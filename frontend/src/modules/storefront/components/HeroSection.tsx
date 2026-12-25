"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FeaturedCategory, SliderImage } from "@/modules/storefront/types";
import { assetUrl } from "@/modules/storefront/types";

type HeroProps = {
  sliders: SliderImage[];
  categories: FeaturedCategory[];
  bgColor?: string;
};

export function HeroSection({ sliders, categories, bgColor }: HeroProps) {
  const [index, setIndex] = useState(0);
  const count = sliders.length || 1;

  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    if (sliders.length < 2) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [sliders.length, next]);

  const slide = sliders[index];

  return (
    <section>
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Category sidebar — megamart style */}
        <aside className="hidden rounded-xl border bg-card lg:col-span-3 lg:block">
          <div className="border-b px-4 py-3">
            <span className="text-sm font-bold">Categories</span>
          </div>
          <ul className="py-1">
            {categories.slice(0, 11).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/products?category=${encodeURIComponent(c.slug)}`}
                  className="flex items-center gap-3 px-4 py-2 text-sm transition hover:bg-muted hover:text-emerald-600"
                >
                  {c.image_url && (
                    <img
                      src={assetUrl(c.image_url) ?? ""}
                      alt=""
                      className="h-6 w-6 shrink-0 rounded-full object-cover"
                    />
                  )}
                  <span className="truncate">{c.name}</span>
                  <ChevronRight size={14} className="ml-auto shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
            {categories.length > 11 && (
              <li>
                <Link
                  href="/categories"
                  className="block px-4 py-2 text-center text-xs font-semibold text-emerald-600 hover:underline"
                >
                  View All Categories
                </Link>
              </li>
            )}
          </ul>
        </aside>

        {/* Slider — admin-managed images */}
        <div
          className="relative overflow-hidden rounded-xl lg:col-span-9"
          style={bgColor ? { backgroundColor: bgColor } : undefined}
        >
          <div className="relative aspect-[2.4/1] min-h-[220px] sm:min-h-[300px] lg:min-h-[390px]">
            {slide ? (
              <Link href={slide.link_url ?? "#"}>
                <img
                  src={assetUrl(slide.image_url) ?? ""}
                  alt="Home slider"
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
                />
              </Link>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-r from-emerald-800 to-teal-700 text-white">
                <div className="p-8 text-center">
                  <h1 className="text-3xl font-bold">Welcome to Our Store</h1>
                  <p className="mt-2 text-white/80">Discover amazing products at great prices</p>
                </div>
              </div>
            )}

            {sliders.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur transition hover:bg-black/60"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur transition hover:bg-black/60"
                  aria-label="Next slide"
                >
                  <ChevronRight size={20} />
                </button>
                <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
                  {sliders.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Slide ${i + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        i === index ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
