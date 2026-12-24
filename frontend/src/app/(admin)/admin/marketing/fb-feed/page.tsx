import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Generate Feed"
      eyebrow="Marketing"
      description="Manage Generate Feed settings and records."
      endpoint="/admin/coupons"
    />
  );
}
