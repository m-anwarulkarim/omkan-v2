import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Dispute Refund Requests"
      eyebrow="Refunds"
      description="Manage Dispute Refund Requests settings and records."
      endpoint="/admin/refunds"
    />
  );
}
