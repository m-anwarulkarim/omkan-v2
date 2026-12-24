import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Select Header"
      eyebrow="Website"
      description="Manage Select Header settings and records."
      endpoint="/admin/settings"
    />
  );
}
