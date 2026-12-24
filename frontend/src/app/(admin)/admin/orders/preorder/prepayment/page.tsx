import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Delayed Prepayment"
      eyebrow="Orders"
      description="Manage Delayed Prepayment settings and records."
      endpoint="/admin/orders"
    />
  );
}
