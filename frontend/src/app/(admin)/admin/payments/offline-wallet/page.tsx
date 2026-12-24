import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Offline Wallet Recharge"
      eyebrow="Payments"
      description="Manage Offline Wallet Recharge settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
