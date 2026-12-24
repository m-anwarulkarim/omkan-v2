import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google reCAPTCHA"
      eyebrow="Setup"
      description="Manage Google reCAPTCHA settings and records."
      endpoint="/admin/settings"
    />
  );
}
