import { SellerProductList } from "@/modules/seller/components/SellerProductList";

export default function SellerWholesalePage() {
  return <SellerProductList title="All Wholesale Products" eyebrow="Wholesale Products" createHref="/seller/wholesale/new" createLabel="Add New Wholesale Product" />;
}
