import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Home"
      eyebrow="Products"
      description="Manage Preorder Home settings and records."
      endpoint="/admin/products"
    />
  );
}
