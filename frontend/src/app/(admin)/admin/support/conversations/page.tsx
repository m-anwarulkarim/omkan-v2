import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Product Conversations"
      eyebrow="Support"
      description="Manage Product Conversations settings and records."
      endpoint="/admin/tickets"
    />
  );
}
