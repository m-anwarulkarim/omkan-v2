"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCcw,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CategoryItem } from "./CategoryGridSection";

const SLIDES = [
  {
    badge: "Flagship Tech Deals",
    title: "Local Commerce + Global Sourcing",
    subtitle: "Shop verified smartphones, laptops, and audio gear with fast UK & BD delivery.",
    image: "/images/hero-tech.jpg",
    ctaLabel: "Browse Catalog",
    ctaHref: "/products",
    secondaryLabel: "Try Smart Search",
    secondaryHref: "/search",
  },
  {
    badge: "New Season Fashion",
    title: "Curated Festive Wear & Sneakers",
    subtitle: "Premium cotton Panjabis, leather accessories, and daily running shoes.",
    image: "/images/hero-fashion.jpg",
    ctaLabel: "Shop Fashion",
    ctaHref: "/best-selling",
    secondaryLabel: "Today's Deals",
    secondaryHref: "/todays-deal",
  },
  {
    badge: "Worldwide Express",
    title: "Direct Air-Cargo Sourcing",
    subtitle: "Order effortlessly with Cash on Delivery or track shipments end-to-end.",
    image: "/images/hero-sourcing.jpg",
    ctaLabel: "Explore Preorders",
    ctaHref: "/preorders",
    secondaryLabel: "Track Order",
    secondaryHref: "/track-order",
  },
];

const TRUST_BADGES = [
  { icon: Wallet, title: "Cash on Delivery", desc: "Guest checkout enabled" },
  { icon: Truck, title: "Fast Delivery", desc: "UK & Bangladesh network" },
  { icon: ShieldCheck, title: "Verified Sellers", desc: "100% quality checked" },
  { icon: RefreshCcw, title: "Easy Returns", desc: "Hassle-free 7-day policy" },
];

export function HeroSection({ categories = [] }: { categories?: CategoryItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[index];

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Category Sidebar (like omkan.shop) */}
        <aside className="hidden rounded-2xl border bg-card p-3 lg:col-span-3 lg:block">
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Categories
            </span>
            <Link href="/categories" className="text-[11px] font-medium text-emerald-600 hover:underline">
              See all
            </Link>
          </div>
          <ul className="space-y-0.5 text-sm">
            {categories.length === 0 ? (
              <li className="px-2 py-2 text-xs text-muted-foreground">Loading categories...</li>
            ) : (
              categories.slice(0, 9).map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/products?category=${encodeURIComponent(c.slug)}`}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition hover:bg-muted hover:text-emerald-600"
                  >
                    <span className="truncate">{c.name}</span>
                    <ChevronRight size={14} className="shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))
            )}
          </ul>
        </aside>

        {/* Main Hero Slider */}
        <div className="relative overflow-hidden rounded-2xl border bg-slate-950 lg:col-span-9">
          <div className="relative min-h-[300px] sm:min-h-[360px] lg:min-h-[390px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-transparent" />

            <div className="relative z-10 flex h-full min-h-[300px] flex-col justify-center p-6 text-white sm:min-h-[360px] sm:p-10 lg:min-h-[390px]">
              <span className="inline-flex w-fit items-center rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur">
                {slide.badge}
              </span>
              <h1 className="mt-4 max-w-xl text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
                {slide.title}
              </h1>
              <p className="mt-2.5 max-w-lg text-sm text-white/80 sm:text-base">
                {slide.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button asChild className="rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400">
                  <Link href={slide.ctaHref} className="inline-flex items-center gap-1.5 font-semibold">
                    {slide.ctaLabel} <ArrowRight size={15} />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
                >
                  <Link href={slide.secondaryHref}>{slide.secondaryLabel}</Link>
                </Button>
              </div>
            </div>

            {/* Arrows */}
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur transition hover:bg-black/60"
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur transition hover:bg-black/60"
              aria-label="Next slide"
            >
              <ChevronRight size={18} />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {SLIDES.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-6 bg-emerald-400" : "w-2 bg-white/50 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trust Badges Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_BADGES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3 rounded-xl border bg-card p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <Icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
