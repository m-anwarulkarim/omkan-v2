import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="OTP Configurations"
      eyebrow="Otp Sms"
      description="Manage OTP Configurations settings and records."
      endpoint="/admin/settings"
    />
  );
}
