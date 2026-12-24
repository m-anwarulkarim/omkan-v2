import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Promotional Product"
      eyebrow="Marketing"
      description="Manage Promotional Product settings and records."
      endpoint="/admin/coupons"
    />
  );
}
