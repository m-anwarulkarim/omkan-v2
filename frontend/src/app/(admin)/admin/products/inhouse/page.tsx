import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="In House Products"
      eyebrow="Products"
      description="Manage In House Products settings and records."
      endpoint="/admin/products"
    />
  );
}
