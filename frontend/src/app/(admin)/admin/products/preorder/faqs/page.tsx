import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="FAQs"
      eyebrow="Products"
      description="Manage FAQs settings and records."
      endpoint="/admin/products"
    />
  );
}
