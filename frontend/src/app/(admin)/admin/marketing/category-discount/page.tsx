import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Category Based Discount"
      eyebrow="Marketing"
      description="Manage Category Based Discount settings and records."
      endpoint="/admin/coupons"
    />
  );
}
