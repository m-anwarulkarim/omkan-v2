import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Categories"
      eyebrow="Blogs"
      description="Manage Categories settings and records."
      endpoint="/admin/settings"
    />
  );
}
