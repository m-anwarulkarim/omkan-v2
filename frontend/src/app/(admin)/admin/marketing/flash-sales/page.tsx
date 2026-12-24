import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Flash Sales"
      eyebrow="Marketing"
      description="Manage Flash Sales settings and records."
      endpoint="/admin/coupons"
    />
  );
}
