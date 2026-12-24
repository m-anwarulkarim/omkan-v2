import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminTaxesPage() {
  return (
    <AdminSettingsPanel
      title="Taxes & Seller GST"
      eyebrow="Finance & Compliance"
      description="Configure default VAT/Tax behavior and seller GSTIN requirements."
      fields={[
        { key: "tax.default_vat_pct", label: "Default VAT %", placeholder: "0" },
        { key: "tax.require_seller_gstin", label: "Require Seller GSTIN (true/false)", placeholder: "false" },
      ]}
    />
  );
}
