import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="WhatsApp Chat"
      eyebrow="Setup"
      description="Manage WhatsApp Chat settings and records."
      endpoint="/admin/settings"
    />
  );
}
