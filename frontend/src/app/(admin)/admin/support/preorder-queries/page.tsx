import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Product Queries"
      eyebrow="Support"
      description="Manage Preorder Product Queries settings and records."
      endpoint="/admin/tickets"
    />
  );
}
