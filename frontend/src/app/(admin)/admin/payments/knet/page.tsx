import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Knet Payment Gateway"
      eyebrow="Payments"
      description="Manage Knet Payment Gateway settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
