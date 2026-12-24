import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Cities"
      eyebrow="Shipping"
      description="Manage Shipping Cities settings and records."
      endpoint="/admin/settings"
    />
  );
}
