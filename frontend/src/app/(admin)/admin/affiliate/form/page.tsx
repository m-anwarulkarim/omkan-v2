import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Affiliate Registration Form"
      eyebrow="Affiliate"
      description="Manage Affiliate Registration Form settings and records."
      endpoint="/admin/users"
    />
  );
}
