import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Products Stock"
      eyebrow="Reports"
      description="Manage Products Stock settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
