import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="African Payment Gateway"
      eyebrow="Payments"
      description="Manage African Payment Gateway settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
