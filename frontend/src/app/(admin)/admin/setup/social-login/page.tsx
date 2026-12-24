import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Social media Logins"
      eyebrow="Setup"
      description="Manage Social media Logins settings and records."
      endpoint="/admin/settings"
    />
  );
}
