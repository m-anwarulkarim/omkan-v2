import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Landing Page"
      eyebrow="Website"
      description="Manage Landing Page settings and records."
      endpoint="/admin/settings"
    />
  );
}
