import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Affiliate Logs"
      eyebrow="Affiliate"
      description="Manage Affiliate Logs settings and records."
      endpoint="/admin/users"
    />
  );
}
