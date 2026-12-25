export interface StorefrontData {
  settings: Record<string, string>;
  featured_categories?: FeaturedCategory[];
  flash_deal?: FlashDeal | null;
  todays_deal_products: ProductCard[];
  featured_products: ProductCard[];
  best_selling_products: ProductCard[];
  new_products: ProductCard[];
  top_sellers: SellerCard[];
  top_brands: BrandCard[];
  banners: Record<string, BannerItem[]>;
  coupons?: CouponCard[];
  classified_products: ClassifiedCard[];
  preorder_products: ProductCard[];
  auction_products: ProductCard[];
  category_wise_products: CategoryProducts[];
  slider_images: SliderImage[];
}

export interface SliderImage {
  image_url: string;
  link_url: string | null;
  sort: number;
}

export interface FeaturedCategory {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
}

export interface FlashDeal {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  banner_url: string | null;
  bg_color: string | null;
  products: FlashProduct[];
}

export interface FlashProduct {
  id: string;
  name: string;
  slug: string;
  thumbnail_url: string | null;
  price_minor: number;
  discount_type: string;
  discount_minor: number | null;
  discount_percent: number | null;
  currency: string;
}

export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  thumbnail_url: string | null;
  price_minor: number;
  old_price_minor: number | null;
  currency: string;
  shop_name: string | null;
  rating: number | null;
  review_count: number;
}

export interface SellerCard {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  rating: number | null;
  review_count: number;
}

export interface BrandCard {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
}

export interface BannerItem {
  id: string;
  title: string | null;
  image_url: string;
  target_url: string | null;
  sort: number;
}

export interface CouponCard {
  id: string;
  code: string;
  discount_type: string;
  amount_minor: number | null;
  percent: number | null;
  min_spend_minor: number | null;
  expires_at: string | null;
}

export interface ClassifiedCard {
  id: string;
  name: string;
  slug: string;
  thumbnail_url: string | null;
  price_minor: number;
  currency: string;
  condition: string;
  seller_name: string | null;
}

export interface CategoryProducts {
  category_id: string;
  category_name: string;
  category_slug: string;
  products: ProductCard[];
}

export function formatPrice(minor: number, currency = "BDT"): string {
  const symbol = currency === "BDT" ? "৳" : currency;
  return `${symbol} ${(minor / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function assetUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  if (key.startsWith("http")) return key;
  const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
  return `${base}/${key}`;
}

export function settingEnabled(settings: Record<string, string>, key: string): boolean {
  const v = settings[key];
  return v === "1" || v?.toLowerCase() === "true";
}
