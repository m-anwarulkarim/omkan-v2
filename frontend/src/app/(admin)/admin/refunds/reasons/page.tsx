import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Refund Reasons"
      eyebrow="Refunds"
      description="Manage Refund Reasons settings and records."
      endpoint="/admin/refunds"
    />
  );
}
