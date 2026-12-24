import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Pickup Addresses"
      eyebrow="Shipping"
      description="Manage Pickup Addresses settings and records."
      endpoint="/admin/settings"
    />
  );
}
