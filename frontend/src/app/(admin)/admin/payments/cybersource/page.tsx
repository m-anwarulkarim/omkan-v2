import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Cybersource Payment Gateway"
      eyebrow="Payments"
      description="Manage Cybersource Payment Gateway settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
