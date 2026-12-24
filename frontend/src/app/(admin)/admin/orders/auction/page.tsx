import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Auction Products Orders"
      eyebrow="Orders"
      description="Manage Auction Products Orders settings and records."
      endpoint="/admin/orders"
    />
  );
}
