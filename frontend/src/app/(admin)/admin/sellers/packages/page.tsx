import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Packages"
      eyebrow="Sellers"
      description="Manage Seller Packages settings and records."
      endpoint="/admin/sellers"
    />
  );
}
