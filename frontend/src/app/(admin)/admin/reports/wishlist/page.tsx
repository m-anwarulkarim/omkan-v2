import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Products wishlist"
      eyebrow="Reports"
      description="Manage Products wishlist settings and records."
      endpoint="/admin/reports/sales"
    />
  );
}
