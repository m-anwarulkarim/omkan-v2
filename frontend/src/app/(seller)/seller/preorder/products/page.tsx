import { SellerProductList } from "@/modules/seller/components/SellerProductList";

export default function SellerPreorderProductsPage() {
  return <SellerProductList title="Preorder Products" eyebrow="Preorder" createHref="/seller/preorder/new" createLabel="Add New Preorder Product" />;
}
