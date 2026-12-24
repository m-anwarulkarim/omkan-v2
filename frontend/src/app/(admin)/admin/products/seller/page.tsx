import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Product"
      eyebrow="Products"
      description="Manage Seller Product settings and records."
      endpoint="/admin/products"
    />
  );
}
