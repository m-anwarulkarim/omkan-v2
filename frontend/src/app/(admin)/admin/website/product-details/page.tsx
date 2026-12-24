import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Product Details"
      eyebrow="Website"
      description="Manage Product Details settings and records."
      endpoint="/admin/settings"
    />
  );
}
