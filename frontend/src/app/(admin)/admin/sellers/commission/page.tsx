import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Commission"
      eyebrow="Sellers"
      description="Manage Seller Commission settings and records."
      endpoint="/admin/sellers"
    />
  );
}
