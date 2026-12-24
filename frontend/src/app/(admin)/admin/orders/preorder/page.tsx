import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="All Orders"
      eyebrow="Orders"
      description="Manage All Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
