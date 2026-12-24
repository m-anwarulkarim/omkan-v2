import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Google Analytics (GA4)"
      eyebrow="Marketing"
      description="Manage Google Analytics (GA4) settings and records."
      endpoint="/admin/coupons"
    />
  );
}
