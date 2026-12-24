import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Smart Bar"
      eyebrow="Attributes"
      description="Manage Smart Bar settings and records."
      endpoint="/admin/products"
    />
  );
}
