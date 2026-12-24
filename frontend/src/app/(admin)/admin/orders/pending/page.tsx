import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Unpaid Orders"
      eyebrow="Orders"
      description="Manage Unpaid Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
