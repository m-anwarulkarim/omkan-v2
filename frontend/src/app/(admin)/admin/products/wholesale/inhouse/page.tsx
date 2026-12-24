import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="In House Wholesale Products"
      eyebrow="Products"
      description="Manage In House Wholesale Products settings and records."
      endpoint="/admin/products"
    />
  );
}
