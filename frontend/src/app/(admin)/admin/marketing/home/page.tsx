import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Marketing Home"
      eyebrow="Marketing"
      description="Manage Marketing Home settings and records."
      endpoint="/admin/coupons"
    />
  );
}
