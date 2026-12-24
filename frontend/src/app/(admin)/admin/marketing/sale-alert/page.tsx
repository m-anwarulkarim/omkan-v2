import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Sell Alert"
      eyebrow="Marketing"
      description="Manage Custom Sell Alert settings and records."
      endpoint="/admin/coupons"
    />
  );
}
