import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Dynamic Pop-up"
      eyebrow="Marketing"
      description="Manage Dynamic Pop-up settings and records."
      endpoint="/admin/coupons"
    />
  );
}
