import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Payouts"
      eyebrow="Sellers"
      description="Manage Payouts settings and records."
      endpoint="/admin/sellers"
    />
  );
}
