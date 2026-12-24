import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="All Auction Products"
      eyebrow="Products"
      description="Manage All Auction Products settings and records."
      endpoint="/admin/products"
    />
  );
}
