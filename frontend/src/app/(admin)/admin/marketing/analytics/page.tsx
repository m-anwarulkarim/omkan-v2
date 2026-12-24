import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Marketing Analytics Home"
      eyebrow="Marketing"
      description="Manage Marketing Analytics Home settings and records."
      endpoint="/admin/coupons"
    />
  );
}
