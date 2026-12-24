import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Notification Types"
      eyebrow="Notifications"
      description="Manage Notification Types settings and records."
      endpoint="/admin/tickets"
    />
  );
}
