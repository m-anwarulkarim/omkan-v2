import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="File System & Cache Configuration"
      eyebrow="Setup"
      description="Manage File System & Cache Configuration settings and records."
      endpoint="/admin/settings"
    />
  );
}
