"use client";

import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { StorefrontData } from "@/modules/storefront/types";
import { settingEnabled } from "@/modules/storefront/types";
import { BannerSection } from "@/modules/storefront/components/BannerSection";
import { CategoryGridSection } from "@/modules/storefront/components/CategoryGridSection";
import { CategoryWiseSection } from "@/modules/storefront/components/CategoryWiseSection";
import { ClassifiedSection } from "@/modules/storefront/components/ClassifiedSection";
import { CouponsSection } from "@/modules/storefront/components/CouponsSection";
import { FlashDealsSection } from "@/modules/storefront/components/FlashDealsSection";
import { HeroSection } from "@/modules/storefront/components/HeroSection";
import { ProductShelfSection } from "@/modules/storefront/components/ProductShelfSection";
import { TopBrandsSection } from "@/modules/storefront/components/TopBrandsSection";
import { TopSellersSection } from "@/modules/storefront/components/TopSellersSection";

export default function HomePage() {
  const [data, setData] = useState<StorefrontData | null>(null);

  useEffect(() => {
    apiFetch<StorefrontData>("/storefront/home")
      .then((r) => setData(r.data))
      .catch(() => {});
  }, []);

  if (!data) {
    return (
      <>
        <StoreHeader />
        <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
          <Skeleton className="h-[390px] w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </main>
        <StoreFooter />
      </>
    );
  }

  const s = data.settings;

  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-7xl space-y-10 px-4 py-6">
        <HeroSection
          sliders={data.slider_images}
          categories={data.featured_categories ?? []}
          bgColor={s.slider_section_bg_color}
        />

        {settingEnabled(s, "enable_featured_categories") && (data.featured_categories?.length ?? 0) > 0 && (
          <CategoryGridSection categories={data.featured_categories!} />
        )}

        {settingEnabled(s, "enable_flash_deal") && data.flash_deal && (
          <FlashDealsSection deal={data.flash_deal} bgColor={s.flash_deal_bg_color} />
        )}

        {settingEnabled(s, "enable_todays_deal") && data.todays_deal_products.length > 0 && (
          <ProductShelfSection
            title="Today's Deal"
            icon="flame"
            products={data.todays_deal_products}
            bgColor={s.todays_deal_section_bg_color}
            viewAllHref="/todays-deal"
          />
        )}

        <BannerSection banners={data.banners["banner_2"] ?? []} columns={2} />

        {settingEnabled(s, "enable_featured_products") && data.featured_products.length > 0 && (
          <ProductShelfSection
            title="Featured Products"
            icon="sparkles"
            products={data.featured_products}
            viewAllHref="/featured"
          />
        )}

        {settingEnabled(s, "enable_preorder_banner_1") && (
          <BannerSection banners={data.banners["preorder_banner_1"] ?? []} columns={1} />
        )}

        {settingEnabled(s, "enable_preorder_featured_products") && data.preorder_products.length > 0 && (
          <ProductShelfSection
            title="Preorder Products"
            icon="clock"
            products={data.preorder_products}
            viewAllHref="/preorders"
          />
        )}

        <BannerSection banners={data.banners["banner_3"] ?? []} columns={3} />

        {settingEnabled(s, "enable_best_selling_products") && data.best_selling_products.length > 0 && (
          <ProductShelfSection
            title="Best Selling"
            icon="trending-up"
            products={data.best_selling_products}
            viewAllHref="/best-selling"
          />
        )}

        {settingEnabled(s, "enable_new_products") && data.new_products.length > 0 && (
          <ProductShelfSection
            title="New Arrivals"
            icon="package"
            products={data.new_products}
            viewAllHref="/products?sort=newest"
          />
        )}

        <BannerSection banners={data.banners["banner_4"] ?? []} columns={2} />

        {settingEnabled(s, "enable_auction_products") && data.auction_products.length > 0 && (
          <ProductShelfSection
            title="Auction Products"
            icon="gavel"
            products={data.auction_products}
            viewAllHref="/auctions"
          />
        )}

        {(settingEnabled(s, "enable_coupon_section") || settingEnabled(s, "coupon_system")) && (data.coupons?.length ?? 0) > 0 && (
          <CouponsSection
            coupons={data.coupons!}
            bgColor={s.cupon_background_color}
            title={s.cupon_title}
            subtitle={s.cupon_subtitle}
          />
        )}

        {settingEnabled(s, "enable_category_wise_products_section") && data.category_wise_products.length > 0 && (
          <CategoryWiseSection categories={data.category_wise_products} />
        )}

        <BannerSection banners={data.banners["banner_5"] ?? []} columns={1} />

        {settingEnabled(s, "enable_classified_products_sections") && data.classified_products.length > 0 && (
          <ClassifiedSection
            items={data.classified_products}
            bannerUrl={s.classified_banner_image_small}
          />
        )}

        {settingEnabled(s, "enable_top_sellers_section") && data.top_sellers.length > 0 && (
          <TopSellersSection sellers={data.top_sellers} />
        )}

        {settingEnabled(s, "enable_top_brands_section") && data.top_brands.length > 0 && (
          <TopBrandsSection brands={data.top_brands} />
        )}

        <BannerSection banners={data.banners["banner_6"] ?? []} columns={3} />
      </main>
      <StoreFooter />
    </>
  );
}
