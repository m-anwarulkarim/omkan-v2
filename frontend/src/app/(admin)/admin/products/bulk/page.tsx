import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Bulk Import"
      eyebrow="Products"
      description="Manage Bulk Import settings and records."
      endpoint="/admin/products"
    />
  );
}
