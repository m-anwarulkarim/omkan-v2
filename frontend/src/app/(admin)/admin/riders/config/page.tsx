import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Configuration"
      eyebrow="Riders"
      description="Manage Configuration settings and records."
      endpoint="/admin/riders"
    />
  );
}
