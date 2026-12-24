import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Email Templates"
      eyebrow="Notifications"
      description="Manage Email Templates settings and records."
      endpoint="/admin/tickets"
    />
  );
}
