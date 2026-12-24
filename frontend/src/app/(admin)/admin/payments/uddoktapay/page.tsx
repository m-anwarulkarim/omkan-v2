import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Uddoktapay"
      eyebrow="Payments"
      description="Manage Uddoktapay settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
