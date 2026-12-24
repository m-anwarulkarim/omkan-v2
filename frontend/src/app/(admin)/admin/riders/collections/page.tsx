import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Collected Histories"
      eyebrow="Riders"
      description="Manage Collected Histories settings and records."
      endpoint="/admin/riders"
    />
  );
}
