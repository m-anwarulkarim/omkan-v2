import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add New product"
      eyebrow="Products"
      description="Manage Add New product settings and records."
      endpoint="/admin/products"
    />
  );
}
