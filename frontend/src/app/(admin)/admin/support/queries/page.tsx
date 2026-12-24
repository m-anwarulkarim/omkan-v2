import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Product Queries"
      eyebrow="Support"
      description="Manage Product Queries settings and records."
      endpoint="/admin/tickets"
    />
  );
}
