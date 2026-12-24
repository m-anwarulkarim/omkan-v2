import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Newsletters"
      eyebrow="Marketing"
      description="Manage Newsletters settings and records."
      endpoint="/admin/coupons"
    />
  );
}
