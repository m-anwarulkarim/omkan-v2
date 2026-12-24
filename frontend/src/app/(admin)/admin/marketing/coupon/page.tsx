import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Coupon"
      eyebrow="Marketing"
      description="Manage Coupon settings and records."
      endpoint="/admin/coupons"
    />
  );
}
