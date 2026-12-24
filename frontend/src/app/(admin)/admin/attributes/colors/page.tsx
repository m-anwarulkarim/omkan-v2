import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Colors"
      eyebrow="Attributes"
      description="Manage Colors settings and records."
      endpoint="/admin/products"
    />
  );
}
