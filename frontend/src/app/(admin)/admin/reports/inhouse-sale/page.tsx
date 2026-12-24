import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="In House Product Sale"
      eyebrow="Reports"
      description="Manage In House Product Sale settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
