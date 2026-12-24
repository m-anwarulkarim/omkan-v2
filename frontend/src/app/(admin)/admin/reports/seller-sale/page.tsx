import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Products Sale"
      eyebrow="Reports"
      description="Manage Seller Products Sale settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
