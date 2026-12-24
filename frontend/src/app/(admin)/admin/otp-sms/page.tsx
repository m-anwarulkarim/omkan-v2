import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminOtpSmsPage() {
  return (
    <AdminSettingsPanel
      title="OTP & SMS Gateways"
      eyebrow="Notifications & Auth"
      description="Configure active SMS provider (fast2sms, mimo, mimsms, msegat, nexmo, sparrow, ssl_wireless, twilio, zender) and OTP expiry."
      fields={[
        { key: "sms.active_provider", label: "Active SMS Provider", placeholder: "ssl_wireless | twilio | mimsms" },
        { key: "otp.expiry_minutes", label: "OTP Expiry (Minutes)", placeholder: "10" },
        { key: "otp.login_enabled", label: "Enable Phone OTP Login (true/false)", placeholder: "true" },
      ]}
    />
  );
}
