import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shiprocket"
      eyebrow="Couriers"
      description="Manage Shiprocket settings and records."
      endpoint="/admin/couriers"
    />
  );
}
