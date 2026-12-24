import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Meta Pixel"
      eyebrow="Marketing"
      description="Manage Meta Pixel settings and records."
      endpoint="/admin/coupons"
    />
  );
}
