import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add New Digital Product"
      eyebrow="Products"
      description="Manage Add New Digital Product settings and records."
      endpoint="/admin/products"
    />
  );
}
