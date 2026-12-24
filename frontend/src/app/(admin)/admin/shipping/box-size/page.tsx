import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Box Size Configuration"
      eyebrow="Shipping"
      description="Manage Shipping Box Size Configuration settings and records."
      endpoint="/admin/settings"
    />
  );
}
