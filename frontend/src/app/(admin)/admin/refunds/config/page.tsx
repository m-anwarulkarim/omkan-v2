import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Refund Configuration"
      eyebrow="Refunds"
      description="Manage Refund Configuration settings and records."
      endpoint="/admin/refunds"
    />
  );
}
