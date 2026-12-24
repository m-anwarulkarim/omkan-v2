import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Manual Payment Methods"
      eyebrow="Payments"
      description="Manage Manual Payment Methods settings and records."
      endpoint="/admin/payments/methods"
    />
  );
}
