import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Subscribers"
      eyebrow="Marketing"
      description="Manage Subscribers settings and records."
      endpoint="/admin/coupons"
    />
  );
}
