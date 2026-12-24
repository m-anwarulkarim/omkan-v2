import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Steadfast"
      eyebrow="Couriers"
      description="Manage Steadfast settings and records."
      endpoint="/admin/couriers"
    />
  );
}
