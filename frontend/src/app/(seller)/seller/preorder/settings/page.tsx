import { SellerInfoSection } from "@/modules/seller/components/SellerInfoSection";

export default function SellerPreorderSettingsPage() {
  return <SellerInfoSection title="Preorder Settings" eyebrow="Preorder" description="Default prepayment percentage and release lead-time rules." inputLabel="Default Deposit (%)" inputPlaceholder="30" actionLabel="Save Settings" />;
}
