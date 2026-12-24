import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Configuration"
      eyebrow="Marketing"
      description="Manage Configuration settings and records."
      endpoint="/admin/coupons"
    />
  );
}
