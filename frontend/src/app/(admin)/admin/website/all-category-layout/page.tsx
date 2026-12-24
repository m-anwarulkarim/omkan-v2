import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="All Category Layout"
      eyebrow="Website"
      description="Manage All Category Layout settings and records."
      endpoint="/admin/settings"
    />
  );
}
