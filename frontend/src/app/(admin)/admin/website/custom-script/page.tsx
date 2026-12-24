import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Script"
      eyebrow="Website"
      description="Manage Custom Script settings and records."
      endpoint="/admin/settings"
    />
  );
}
