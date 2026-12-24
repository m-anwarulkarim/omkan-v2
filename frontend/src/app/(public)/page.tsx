"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";
import { AuctionSection } from "@/modules/storefront/components/AuctionSection";
import { CategoryGridSection, type CategoryItem } from "@/modules/storefront/components/CategoryGridSection";
import { ClassifiedSection, type ClassifiedCardItem } from "@/modules/storefront/components/ClassifiedSection";
import { CouponsSection } from "@/modules/storefront/components/CouponsSection";
import { FeaturedProductsSection, type ProductCardItem } from "@/modules/storefront/components/FeaturedProductsSection";
import { FlashDealsSection, type FlashDealItem } from "@/modules/storefront/components/FlashDealsSection";
import { HeroSection } from "@/modules/storefront/components/HeroSection";
import { PreorderSection, type PreorderCardItem } from "@/modules/storefront/components/PreorderSection";
import { ProductShelfSection } from "@/modules/storefront/components/ProductShelfSection";
import { PromoBannerSection } from "@/modules/storefront/components/PromoBannerSection";
import { TodaysDealSection } from "@/modules/storefront/components/TodaysDealSection";
import { TopBrandsSection, type BrandCardItem } from "@/modules/storefront/components/TopBrandsSection";
import { TopSellersSection } from "@/modules/storefront/components/TopSellersSection";
import { WorkspacesSection } from "@/modules/storefront/components/WorkspacesSection";

export default function HomePage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [brands, setBrands] = useState<BrandCardItem[]>([]);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [deals, setDeals] = useState<FlashDealItem[]>([]);
  const [preorders, setPreorders] = useState<PreorderCardItem[]>([]);
  const [classifieds, setClassifieds] = useState<ClassifiedCardItem[]>([]);

  useEffect(() => {
    apiFetch<CategoryItem[]>("/catalog/categories").then((r) => setCategories(r.data ?? [])).catch(() => {});
    apiFetch<BrandCardItem[]>("/catalog/brands").then((r) => setBrands(r.data ?? [])).catch(() => {});
    apiFetch<ProductCardItem[]>("/catalog/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
    apiFetch<{ flash_deals: FlashDealItem[] }>("/marketing/storefront")
      .then((r) => setDeals(r.data?.flash_deals ?? []))
      .catch(() => {});
    apiFetch<PreorderCardItem[]>("/catalog/preorders").then((r) => setPreorders(r.data ?? [])).catch(() => {});
    apiFetch<ClassifiedCardItem[]>("/catalog/classified").then((r) => setClassifieds(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8">
        {/* 1. Hero / Sliders */}
        <HeroSection categories={categories} />

        {/* 2. Flash Deals */}
        <FlashDealsSection deals={deals} />

        {/* 3. Today's Deal */}
        <TodaysDealSection products={products} />

        {/* 4. Featured Categories */}
        <CategoryGridSection categories={categories} />

        {/* 5. Promotional Banner 1 */}
        <PromoBannerSection
          eyebrow="Global Sourcing"
          title="Search Local & International Products Together"
          description="Use smart text, voice, or image search to discover in-stock items and direct global sourcing."
          ctaLabel="Try Smart Search"
          ctaHref="/search"
        />

        {/* 6. Featured Products */}
        <FeaturedProductsSection products={products} />

        {/* 7. Featured Preorder Products */}
        <PreorderSection title="Featured Preorder Products" items={preorders} />

        {/* 8. Promotional Banner 2 */}
        <PromoBannerSection
          eyebrow="Seasonal Campaign"
          title="Save Big on Best Selling Essentials"
          description="Explore curated collections with fast UK & BD delivery."
          ctaLabel="Shop Best Sellers"
          ctaHref="/best-selling"
          gradient="from-indigo-900 via-slate-900 to-violet-900"
        />

        {/* 9. Best Selling Products */}
        <ProductShelfSection
          title="Best Selling Products"
          subtitle="Top-ordered products across our marketplace."
          viewAllHref="/best-selling"
          products={products}
          emptyText="Best-selling products will appear here once orders come in."
        />

        {/* 10. New Products */}
        <ProductShelfSection
          title="New Products"
          subtitle="Fresh arrivals just added by Omkan & verified sellers."
          viewAllHref="/products"
          products={products}
          emptyText="New arrivals will appear here once published."
        />

        {/* 11. Promotional Banner 3 */}
        <PromoBannerSection
          eyebrow="Direct Store"
          title="In-House Fulfilled Quality Guarantee"
          description="Quality-checked items shipped directly from our fulfillment hub."
          ctaLabel="Explore In-House"
          ctaHref="/inhouse"
          gradient="from-emerald-900 via-teal-900 to-slate-900"
        />

        {/* 12. Auction Products */}
        <AuctionSection />

        {/* 13. Coupons Section */}
        <CouponsSection />

        {/* 14. Category-wise Products */}
        <ProductShelfSection
          title="Category-wise Products"
          subtitle="Browse popular picks grouped from featured categories."
          viewAllHref="/categories"
          products={products}
          emptyText="Category-wise product highlights will appear here once categorized."
        />

        {/* 15. Newest Preorder Products */}
        <PreorderSection title="Newest Preorder Products" items={preorders} />

        {/* 16. Classified Products */}
        <ClassifiedSection items={classifieds} />

        {/* 17. Top Sellers */}
        <TopSellersSection />

        {/* 18. Top Brands */}
        <TopBrandsSection brands={brands} />

        {/* 19. Role Workspaces */}
        <WorkspacesSection />
      </main>
      <StoreFooter />
    </>
  );
}
