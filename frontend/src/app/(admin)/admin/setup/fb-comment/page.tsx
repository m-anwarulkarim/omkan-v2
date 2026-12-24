import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Facebook Comment"
      eyebrow="Setup"
      description="Manage Facebook Comment settings and records."
      endpoint="/admin/settings"
    />
  );
}
