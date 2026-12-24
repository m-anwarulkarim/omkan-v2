import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Homepage Settings"
      eyebrow="Website"
      description="Manage Homepage Settings settings and records."
      endpoint="/admin/settings"
    />
  );
}
