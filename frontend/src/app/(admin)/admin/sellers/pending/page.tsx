import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Applied Seller"
      eyebrow="Sellers"
      description="Manage Applied Seller settings and records."
      endpoint="/admin/sellers"
    />
  );
}
