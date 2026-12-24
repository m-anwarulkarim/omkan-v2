import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Commission History"
      eyebrow="Reports"
      description="Manage Commission History settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
