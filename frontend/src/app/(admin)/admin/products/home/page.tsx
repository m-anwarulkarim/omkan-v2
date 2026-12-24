import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Product Home"
      eyebrow="Products"
      description="Manage Product Home settings and records."
      endpoint="/admin/products"
    />
  );
}
