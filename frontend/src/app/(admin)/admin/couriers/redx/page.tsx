import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Redx Configuration"
      eyebrow="Couriers"
      description="Manage Redx Configuration settings and records."
      endpoint="/admin/couriers"
    />
  );
}
