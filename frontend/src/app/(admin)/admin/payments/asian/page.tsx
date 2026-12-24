import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Asian Payment Gateway"
      eyebrow="Payments"
      description="Manage Asian Payment Gateway settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
