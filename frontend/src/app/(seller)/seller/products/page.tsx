import { SellerProductList } from "@/modules/seller/components/SellerProductList";

export default function SellerProductsPage() {
  return <SellerProductList title="All Products" eyebrow="Product Management" createHref="/seller/products/new" createLabel="Add New Product" />;
}
