import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Label"
      eyebrow="Attributes"
      description="Manage Custom Label settings and records."
      endpoint="/admin/products"
    />
  );
}
