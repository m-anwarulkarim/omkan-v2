import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Wallet Recharge History"
      eyebrow="Reports"
      description="Manage Wallet Recharge History settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
