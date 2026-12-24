import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Verification Form"
      eyebrow="Sellers"
      description="Manage Seller Verification Form settings and records."
      endpoint="/admin/sellers"
    />
  );
}
