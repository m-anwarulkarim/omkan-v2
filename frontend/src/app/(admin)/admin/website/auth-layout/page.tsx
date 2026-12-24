import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Authentication Layout & Settings"
      eyebrow="Website"
      description="Manage Authentication Layout & Settings settings and records."
      endpoint="/admin/settings"
    />
  );
}
