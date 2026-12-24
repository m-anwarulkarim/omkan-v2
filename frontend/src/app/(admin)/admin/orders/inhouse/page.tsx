import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Inhouse orders"
      eyebrow="Orders"
      description="Manage Inhouse orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
