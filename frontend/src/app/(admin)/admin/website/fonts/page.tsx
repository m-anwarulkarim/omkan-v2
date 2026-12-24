import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Font Family"
      eyebrow="Website"
      description="Manage Font Family settings and records."
      endpoint="/admin/settings"
    />
  );
}
