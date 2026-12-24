import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Product Conversation"
      eyebrow="Support"
      description="Manage Preorder Product Conversation settings and records."
      endpoint="/admin/tickets"
    />
  );
}
