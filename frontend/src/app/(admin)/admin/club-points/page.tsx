import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminClubPointsPage() {
  return (
    <AdminSettingsPanel
      title="Club Points Configuration"
      eyebrow="Loyalty Program"
      description="Configure points-per-currency conversion rate for customer wallet redemption."
      fields={[
        { key: "club_point.points_per_unit", label: "Points per 1.00 Currency Unit", placeholder: "10" },
        { key: "club_point.expiry_days", label: "Point Expiry (Days)", placeholder: "365" },
      ]}
    />
  );
}
