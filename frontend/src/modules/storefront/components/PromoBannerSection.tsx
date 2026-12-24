"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PromoBannerSection({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref,
  gradient = "from-slate-900 via-slate-800 to-emerald-900",
}: {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  gradient?: string;
}) {
  return (
    <section className={`overflow-hidden rounded-2xl bg-gradient-to-r ${gradient} p-6 text-white sm:p-8`}>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">{eyebrow}</p>
          <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>
          <p className="max-w-xl text-sm text-white/80">{description}</p>
        </div>
        <Button asChild variant="secondary" className="shrink-0">
          <Link href={ctaHref} className="inline-flex items-center gap-1.5">
            {ctaLabel} <ArrowRight size={14} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
