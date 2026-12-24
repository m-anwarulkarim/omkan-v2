import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="User Points"
      eyebrow="Club Points"
      description="Manage User Points settings and records."
      endpoint="/admin/users"
    />
  );
}
