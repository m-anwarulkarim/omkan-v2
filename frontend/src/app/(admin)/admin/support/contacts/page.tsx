import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Contacts"
      eyebrow="Support"
      description="Manage Contacts settings and records."
      endpoint="/admin/tickets"
    />
  );
}
