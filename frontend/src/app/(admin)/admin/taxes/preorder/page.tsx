import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Preorder Products"
      eyebrow="Taxes"
      description="Manage Preorder Products settings and records."
      endpoint="/admin/settings"
    />
  );
}
