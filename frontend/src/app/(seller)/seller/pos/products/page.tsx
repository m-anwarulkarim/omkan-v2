import { SellerProductList } from "@/modules/seller/components/SellerProductList";

export default function SellerPOSProductsPage() {
  return <SellerProductList title="POS Products" eyebrow="POS System" createHref="/seller/products/new" createLabel="Add Product" />;
}
