import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Pick-up Point Orders"
      eyebrow="Orders"
      description="Manage Pick-up Point Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
