import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add New Preorder products"
      eyebrow="Products"
      description="Manage Add New Preorder products settings and records."
      endpoint="/admin/products"
    />
  );
}
