import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="POS Configuration"
      eyebrow="Pos"
      description="Manage POS Configuration settings and records."
      endpoint="/admin/orders"
    />
  );
}
