import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="System Setup"
      eyebrow="Website"
      description="Manage System Setup settings and records."
      endpoint="/admin/settings"
    />
  );
}
