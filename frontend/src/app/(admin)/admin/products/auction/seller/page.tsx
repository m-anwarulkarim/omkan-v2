import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Auction Products"
      eyebrow="Products"
      description="Manage Seller Auction Products settings and records."
      endpoint="/admin/products"
    />
  );
}
