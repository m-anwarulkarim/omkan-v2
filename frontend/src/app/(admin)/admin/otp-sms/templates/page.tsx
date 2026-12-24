import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="SMS Templates"
      eyebrow="Otp Sms"
      description="Manage SMS Templates settings and records."
      endpoint="/admin/settings"
    />
  );
}
