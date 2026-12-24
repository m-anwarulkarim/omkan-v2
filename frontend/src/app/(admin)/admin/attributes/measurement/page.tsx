import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Measurement Points"
      eyebrow="Attributes"
      description="Manage Measurement Points settings and records."
      endpoint="/admin/products"
    />
  );
}
