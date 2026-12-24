import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Affiliate Users"
      eyebrow="Affiliate"
      description="Manage Affiliate Users settings and records."
      endpoint="/admin/users"
    />
  );
}
