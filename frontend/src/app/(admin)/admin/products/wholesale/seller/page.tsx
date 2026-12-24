import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Seller Wholesale Products"
      eyebrow="Products"
      description="Manage Seller Wholesale Products settings and records."
      endpoint="/admin/products"
    />
  );
}
