import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Footer Settings"
      eyebrow="Website"
      description="Manage Footer Settings settings and records."
      endpoint="/admin/settings"
    />
  );
}
