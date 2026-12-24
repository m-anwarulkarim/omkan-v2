import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="All Wholesale Products"
      eyebrow="Products"
      description="Manage All Wholesale Products settings and records."
      endpoint="/admin/products"
    />
  );
}
