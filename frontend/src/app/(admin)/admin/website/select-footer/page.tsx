import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Select Footer"
      eyebrow="Website"
      description="Manage Select Footer settings and records."
      endpoint="/admin/settings"
    />
  );
}
