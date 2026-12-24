import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Note List"
      eyebrow="Attributes"
      description="Manage Note List settings and records."
      endpoint="/admin/products"
    />
  );
}
