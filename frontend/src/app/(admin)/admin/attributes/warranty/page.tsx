import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Warranty"
      eyebrow="Attributes"
      description="Manage Warranty settings and records."
      endpoint="/admin/products"
    />
  );
}
