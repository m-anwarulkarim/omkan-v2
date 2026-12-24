import { SellerProductList } from "@/modules/seller/components/SellerProductList";

export default function SellerAuctionsPage() {
  return <SellerProductList title="All Auction Products" eyebrow="Auction Products" createHref="/seller/auctions/new" createLabel="Add New Auction Product" />;
}
