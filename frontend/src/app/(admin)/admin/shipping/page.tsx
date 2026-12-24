import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminShippingPage() {
  return (
    <AdminSettingsPanel
      title="Shipping Modes & Rates"
      eyebrow="Logistics & Shipping"
      description="Configure active shipping mode (flat_rate, product_wise_shipping, area_wise_shipping, carrier_wise_shipping) and flat rate cost."
      fields={[
        { key: "shipping_type", label: "Active Shipping Mode", placeholder: "product_wise_shipping" },
        { key: "shipping.flat_rate_minor", label: "Flat Rate Cost (Minor Units)", placeholder: "6000" },
      ]}
    />
  );
}
