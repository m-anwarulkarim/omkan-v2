import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google Firebase"
      eyebrow="Setup"
      description="Manage Google Firebase settings and records."
      endpoint="/admin/settings"
    />
  );
}
