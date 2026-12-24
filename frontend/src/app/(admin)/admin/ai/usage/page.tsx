import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Token Usage"
      eyebrow="Ai"
      description="Manage Token Usage settings and records."
      endpoint="/admin/settings"
    />
  );
}
