import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Appearance"
      eyebrow="Website"
      description="Manage Appearance settings and records."
      endpoint="/admin/settings"
    />
  );
}
