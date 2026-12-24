import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Orders"
      eyebrow="Orders"
      description="Manage Seller Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
