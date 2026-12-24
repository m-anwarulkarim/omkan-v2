import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Visitors"
      eyebrow="Marketing"
      description="Manage Custom Visitors settings and records."
      endpoint="/admin/coupons"
    />
  );
}
