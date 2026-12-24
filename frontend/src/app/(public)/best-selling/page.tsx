import { PublicProductCollection } from "@/modules/storefront/components/PublicProductCollection";

export default function BestSellingPage() {
  return (
    <PublicProductCollection
      title="Best Selling Products"
      subtitle="Most popular products ordered by customers."
      emptyText="No best-selling products available yet."
    />
  );
}
