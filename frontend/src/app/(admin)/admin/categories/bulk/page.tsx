import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Bulk Import/Export"
      eyebrow="Categories"
      description="Manage Bulk Import/Export settings and records."
      endpoint="/catalog/categories"
    />
  );
}
