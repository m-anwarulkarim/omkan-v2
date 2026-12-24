import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="User Searches"
      eyebrow="Reports"
      description="Manage User Searches settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
