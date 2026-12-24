import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Redx Pickup Store"
      eyebrow="Couriers"
      description="Manage Redx Pickup Store settings and records."
      endpoint="/admin/couriers"
    />
  );
}
