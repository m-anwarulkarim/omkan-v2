import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="All Elements"
      eyebrow="Website"
      description="Manage All Elements settings and records."
      endpoint="/admin/settings"
    />
  );
}
