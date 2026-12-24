import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add Delivery Boy"
      eyebrow="Riders"
      description="Manage Add Delivery Boy settings and records."
      endpoint="/admin/riders"
    />
  );
}
