"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";
import { CategoryGridSection, type CategoryItem } from "@/modules/storefront/components/CategoryGridSection";
import { FeaturedProductsSection, type ProductCardItem } from "@/modules/storefront/components/FeaturedProductsSection";
import { FlashDealsSection, type FlashDealItem } from "@/modules/storefront/components/FlashDealsSection";
import { HeroSection } from "@/modules/storefront/components/HeroSection";
import { WorkspacesSection } from "@/modules/storefront/components/WorkspacesSection";

export default function HomePage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [deals, setDeals] = useState<FlashDealItem[]>([]);

  useEffect(() => {
    apiFetch<CategoryItem[]>("/catalog/categories").then((r) => setCategories(r.data ?? [])).catch(() => {});
    apiFetch<ProductCardItem[]>("/catalog/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
    apiFetch<{ flash_deals: FlashDealItem[] }>("/marketing/storefront")
      .then((r) => setDeals(r.data?.flash_deals ?? []))
      .catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8">
        <HeroSection />
        <FlashDealsSection deals={deals} />
        <CategoryGridSection categories={categories} />
        <FeaturedProductsSection products={products} />
        <WorkspacesSection />
      </main>
      <StoreFooter />
    </>
  );
}
