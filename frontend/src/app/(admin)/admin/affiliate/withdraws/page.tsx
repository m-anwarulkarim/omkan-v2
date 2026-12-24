import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Affiliate Withdraw Requests"
      eyebrow="Affiliate"
      description="Manage Affiliate Withdraw Requests settings and records."
      endpoint="/admin/users"
    />
  );
}
