import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Prompt Templates"
      eyebrow="Ai"
      description="Manage Prompt Templates settings and records."
      endpoint="/admin/settings"
    />
  );
}
