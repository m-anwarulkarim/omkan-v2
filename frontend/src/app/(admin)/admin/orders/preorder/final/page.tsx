import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Delayed Final Orders"
      eyebrow="Orders"
      description="Manage Delayed Final Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
