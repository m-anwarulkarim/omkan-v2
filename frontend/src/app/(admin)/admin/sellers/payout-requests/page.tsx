import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Payout Requests"
      eyebrow="Sellers"
      description="Manage Payout Requests settings and records."
      endpoint="/admin/sellers"
    />
  );
}
