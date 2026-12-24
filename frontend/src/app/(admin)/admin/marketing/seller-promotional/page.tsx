import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Promotional Product"
      eyebrow="Marketing"
      description="Manage Seller Promotional Product settings and records."
      endpoint="/admin/coupons"
    />
  );
}
