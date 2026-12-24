import { PublicProductCollection } from "@/modules/storefront/components/PublicProductCollection";

export default function InHouseProductsPage() {
  return (
    <PublicProductCollection
      title="In-House Products"
      subtitle="Direct store inventory fulfilled by Omkan."
      emptyText="No in-house products available yet."
    />
  );
}
