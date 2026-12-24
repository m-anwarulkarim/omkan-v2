import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Offline Customer Package Payments"
      eyebrow="Payments"
      description="Manage Offline Customer Package Payments settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
