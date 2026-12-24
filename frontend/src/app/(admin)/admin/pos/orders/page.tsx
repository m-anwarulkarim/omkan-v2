import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="POS Orders"
      eyebrow="Pos"
      description="Manage POS Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
