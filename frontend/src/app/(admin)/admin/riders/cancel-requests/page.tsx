import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Cancel Request"
      eyebrow="Riders"
      description="Manage Cancel Request settings and records."
      endpoint="/admin/riders"
    />
  );
}
