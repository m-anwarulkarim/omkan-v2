import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Select Homepage"
      eyebrow="Website"
      description="Manage Select Homepage settings and records."
      endpoint="/admin/settings"
    />
  );
}
