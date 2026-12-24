import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Referral Users"
      eyebrow="Affiliate"
      description="Manage Referral Users settings and records."
      endpoint="/admin/users"
    />
  );
}
