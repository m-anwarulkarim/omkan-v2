import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminAffiliatePage() {
  return (
    <AdminSettingsPanel
      title="Affiliate Program Settings"
      eyebrow="Growth & Referrals"
      description="Configure default affiliate commission percentage and minimum payout threshold."
      fields={[
        { key: "affiliate.default_commission_pct", label: "Default Commission %", placeholder: "5" },
        { key: "affiliate.min_withdraw_minor", label: "Minimum Withdraw (Minor Units)", placeholder: "50000" },
      ]}
    />
  );
}
