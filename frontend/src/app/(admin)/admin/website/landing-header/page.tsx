import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Header Nav"
      eyebrow="Website"
      description="Manage Header Nav settings and records."
      endpoint="/admin/settings"
    />
  );
}
