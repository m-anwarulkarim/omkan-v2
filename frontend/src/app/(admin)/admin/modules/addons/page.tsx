import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Addon Manager"
      eyebrow="Modules"
      description="Manage Addon Manager settings and records."
      endpoint="/admin/modules"
    />
  );
}
