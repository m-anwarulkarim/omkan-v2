import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Countries"
      eyebrow="Shipping"
      description="Manage Shipping Countries settings and records."
      endpoint="/admin/settings"
    />
  );
}
