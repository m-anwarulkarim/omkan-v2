import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Staff permissions"
      eyebrow="Staff"
      description="Manage Staff permissions settings and records."
      endpoint="/admin/staff"
    />
  );
}
