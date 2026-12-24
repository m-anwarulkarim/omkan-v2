import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Top Bar List"
      eyebrow="Website"
      description="Manage Top Bar List settings and records."
      endpoint="/admin/settings"
    />
  );
}
