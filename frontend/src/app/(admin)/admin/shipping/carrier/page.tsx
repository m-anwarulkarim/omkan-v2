import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Carrier"
      eyebrow="Shipping"
      description="Manage Shipping Carrier settings and records."
      endpoint="/admin/settings"
    />
  );
}
