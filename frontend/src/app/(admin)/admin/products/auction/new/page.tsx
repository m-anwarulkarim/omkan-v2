import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add New auction product"
      eyebrow="Products"
      description="Manage Add New auction product settings and records."
      endpoint="/admin/products"
    />
  );
}
