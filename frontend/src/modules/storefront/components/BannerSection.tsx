"use client";

import Link from "next/link";
import type { BannerItem } from "@/modules/storefront/types";
import { assetUrl } from "@/modules/storefront/types";

type BannerSectionProps = {
  banners: BannerItem[];
  columns?: 1 | 2 | 3;
};

const gridClass: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

export function BannerSection({ banners, columns = 1 }: BannerSectionProps) {
  if (banners.length === 0) return null;

  return (
    <section className={`grid gap-4 ${gridClass[columns] ?? gridClass[1]}`}>
      {banners.slice(0, columns === 1 ? 1 : columns === 2 ? 2 : 3).map((b) => {
        const img = (
          <img
            src={assetUrl(b.image_url) ?? ""}
            alt={b.title ?? "Promotional banner"}
            className="h-full w-full rounded-xl object-cover transition hover:opacity-90"
          />
        );

        if (b.target_url) {
          return (
            <Link key={b.id} href={b.target_url} className="block overflow-hidden rounded-xl">
              {img}
            </Link>
          );
        }

        return (
          <div key={b.id} className="overflow-hidden rounded-xl">
            {img}
          </div>
        );
      })}
    </section>
  );
}
