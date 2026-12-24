import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google TAG Manager"
      eyebrow="Marketing"
      description="Manage Google TAG Manager settings and records."
      endpoint="/admin/coupons"
    />
  );
}
