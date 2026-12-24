import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="SMTP Settings"
      eyebrow="Setup"
      description="Manage SMTP Settings settings and records."
      endpoint="/admin/settings"
    />
  );
}
