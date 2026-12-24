import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Alert"
      eyebrow="Marketing"
      description="Manage Custom Alert settings and records."
      endpoint="/admin/coupons"
    />
  );
}
