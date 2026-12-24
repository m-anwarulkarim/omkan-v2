import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Pages"
      eyebrow="Website"
      description="Manage Pages settings and records."
      endpoint="/admin/settings"
    />
  );
}
