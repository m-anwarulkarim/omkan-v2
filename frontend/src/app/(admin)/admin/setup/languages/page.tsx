import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Languages"
      eyebrow="Setup"
      description="Manage Languages settings and records."
      endpoint="/admin/settings"
    />
  );
}
