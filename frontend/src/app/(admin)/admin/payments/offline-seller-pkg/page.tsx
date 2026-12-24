import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Offline Seller Package Payments"
      eyebrow="Payments"
      description="Manage Offline Seller Package Payments settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
