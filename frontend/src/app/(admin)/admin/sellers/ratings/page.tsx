import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Rating & Followers"
      eyebrow="Sellers"
      description="Manage Seller Rating & Followers settings and records."
      endpoint="/admin/sellers"
    />
  );
}
