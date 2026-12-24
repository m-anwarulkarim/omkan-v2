import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Areas"
      eyebrow="Shipping"
      description="Manage Shipping Areas settings and records."
      endpoint="/admin/settings"
    />
  );
}
