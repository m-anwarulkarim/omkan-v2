import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Currency"
      eyebrow="Setup"
      description="Manage Currency settings and records."
      endpoint="/admin/settings"
    />
  );
}
