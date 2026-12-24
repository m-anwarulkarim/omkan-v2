import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Meta Conversion API"
      eyebrow="Marketing"
      description="Manage Meta Conversion API settings and records."
      endpoint="/admin/coupons"
    />
  );
}
