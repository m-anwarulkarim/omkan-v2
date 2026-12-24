import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Pathao"
      eyebrow="Couriers"
      description="Manage Pathao settings and records."
      endpoint="/admin/couriers"
    />
  );
}
