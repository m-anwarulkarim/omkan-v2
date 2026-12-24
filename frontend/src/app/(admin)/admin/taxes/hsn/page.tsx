import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="HSN Assign"
      eyebrow="Taxes"
      description="Manage HSN Assign settings and records."
      endpoint="/admin/settings"
    />
  );
}
