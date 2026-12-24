import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Notification"
      eyebrow="Notifications"
      description="Manage Custom Notification settings and records."
      endpoint="/admin/tickets"
    />
  );
}
