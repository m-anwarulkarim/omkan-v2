import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Payment Histories"
      eyebrow="Riders"
      description="Manage Payment Histories settings and records."
      endpoint="/admin/riders"
    />
  );
}
