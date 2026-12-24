import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Unit"
      eyebrow="Attributes"
      description="Manage Unit settings and records."
      endpoint="/admin/products"
    />
  );
}
