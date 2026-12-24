import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Notification Types"
      eyebrow="Notifications"
      description="Manage Preorder Notification Types settings and records."
      endpoint="/admin/tickets"
    />
  );
}
