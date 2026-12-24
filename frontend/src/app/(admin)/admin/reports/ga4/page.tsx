import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google Analytics Reports"
      eyebrow="Reports"
      description="Manage Google Analytics Reports settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
