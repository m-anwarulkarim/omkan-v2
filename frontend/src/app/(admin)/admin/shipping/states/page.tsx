import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping States"
      eyebrow="Shipping"
      description="Manage Shipping States settings and records."
      endpoint="/admin/settings"
    />
  );
}
