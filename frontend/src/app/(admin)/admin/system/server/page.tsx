import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Server status"
      eyebrow="System"
      description="Manage Server status settings and records."
      endpoint="/admin/audit-logs"
    />
  );
}
