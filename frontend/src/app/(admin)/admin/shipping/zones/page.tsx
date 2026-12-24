import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Zones"
      eyebrow="Shipping"
      description="Manage Shipping Zones settings and records."
      endpoint="/admin/settings"
    />
  );
}
