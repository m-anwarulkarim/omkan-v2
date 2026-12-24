import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Bulk Export"
      eyebrow="Products"
      description="Manage Bulk Export settings and records."
      endpoint="/admin/products"
    />
  );
}
