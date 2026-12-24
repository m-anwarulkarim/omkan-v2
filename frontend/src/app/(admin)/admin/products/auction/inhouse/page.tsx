import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Inhouse Auction Products"
      eyebrow="Products"
      description="Manage Inhouse Auction Products settings and records."
      endpoint="/admin/products"
    />
  );
}
