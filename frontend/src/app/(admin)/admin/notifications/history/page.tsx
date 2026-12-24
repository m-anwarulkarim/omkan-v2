import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Custom Notification History"
      eyebrow="Notifications"
      description="Manage Custom Notification History settings and records."
      endpoint="/admin/tickets"
    />
  );
}
