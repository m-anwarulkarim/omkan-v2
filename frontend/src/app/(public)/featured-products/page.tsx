import { PublicProductCollection } from "@/modules/storefront/components/PublicProductCollection";

export default function FeaturedProductsPage() {
  return (
    <PublicProductCollection
      title="Featured Products"
      subtitle="Curated marketplace highlights selected by our team."
      emptyText="No featured products available yet."
    />
  );
}
