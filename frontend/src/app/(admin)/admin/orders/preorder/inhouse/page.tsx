import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Inhouse Orders"
      eyebrow="Orders"
      description="Manage Inhouse Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
