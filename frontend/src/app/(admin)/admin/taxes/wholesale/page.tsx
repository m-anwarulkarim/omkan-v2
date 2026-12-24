import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Wholesale Products"
      eyebrow="Taxes"
      description="Manage Wholesale Products settings and records."
      endpoint="/admin/settings"
    />
  );
}
