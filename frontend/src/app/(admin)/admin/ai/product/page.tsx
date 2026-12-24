import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Add/Edit Product With AI"
      eyebrow="Ai"
      description="Manage Add/Edit Product With AI settings and records."
      endpoint="/admin/settings"
    />
  );
}
