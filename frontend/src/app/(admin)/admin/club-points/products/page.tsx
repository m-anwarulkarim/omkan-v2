import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Set Product Point"
      eyebrow="Club Points"
      description="Manage Set Product Point settings and records."
      endpoint="/admin/users"
    />
  );
}
