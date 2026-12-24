import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Settings"
      eyebrow="Products"
      description="Manage Preorder Settings settings and records."
      endpoint="/admin/products"
    />
  );
}
