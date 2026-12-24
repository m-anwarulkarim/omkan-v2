import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Sitemap Generator"
      eyebrow="System"
      description="Manage Sitemap Generator settings and records."
      endpoint="/admin/audit-logs"
    />
  );
}
