import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Shipping Configuration"
      eyebrow="Shipping"
      description="Manage Shipping Configuration settings and records."
      endpoint="/admin/settings"
    />
  );
}
