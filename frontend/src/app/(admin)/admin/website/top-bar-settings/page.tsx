import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Top Bar Settings"
      eyebrow="Website"
      description="Manage Top Bar Settings settings and records."
      endpoint="/admin/settings"
    />
  );
}
