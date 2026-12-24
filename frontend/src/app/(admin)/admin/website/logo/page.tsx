import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Logo & Favicon"
      eyebrow="Website"
      description="Manage Logo & Favicon settings and records."
      endpoint="/admin/settings"
    />
  );
}
