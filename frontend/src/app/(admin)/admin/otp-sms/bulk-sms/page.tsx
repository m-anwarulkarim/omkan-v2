import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Bulk SMS"
      eyebrow="Otp Sms"
      description="Manage Bulk SMS settings and records."
      endpoint="/admin/settings"
    />
  );
}
