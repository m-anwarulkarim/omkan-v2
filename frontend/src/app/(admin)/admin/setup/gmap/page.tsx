import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google Map"
      eyebrow="Setup"
      description="Manage Google Map settings and records."
      endpoint="/admin/settings"
    />
  );
}
