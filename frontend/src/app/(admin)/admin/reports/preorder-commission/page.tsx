import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Commission History"
      eyebrow="Reports"
      description="Manage Preorder Commission History settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
