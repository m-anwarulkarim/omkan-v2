import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Based Commission"
      eyebrow="Sellers"
      description="Manage Seller Based Commission settings and records."
      endpoint="/admin/sellers"
    />
  );
}
