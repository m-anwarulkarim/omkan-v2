import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Offline Payout Methods"
      eyebrow="Payments"
      description="Manage Offline Payout Methods settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
