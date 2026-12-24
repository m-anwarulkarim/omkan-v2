import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Sourcing Orders"
      eyebrow="Sourcing"
      description="Manage Sourcing Orders settings and records."
      endpoint="/admin/sourcing-orders"
    />
  );
}
