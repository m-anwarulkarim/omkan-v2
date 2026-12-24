import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Global SEO"
      eyebrow="Website"
      description="Manage Global SEO settings and records."
      endpoint="/admin/settings"
    />
  );
}
