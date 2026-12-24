import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Size Chart"
      eyebrow="Attributes"
      description="Manage Size Chart settings and records."
      endpoint="/admin/products"
    />
  );
}
