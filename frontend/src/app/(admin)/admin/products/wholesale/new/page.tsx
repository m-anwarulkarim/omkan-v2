import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add New Wholesale Product"
      eyebrow="Products"
      description="Manage Add New Wholesale Product settings and records."
      endpoint="/admin/products"
    />
  );
}
