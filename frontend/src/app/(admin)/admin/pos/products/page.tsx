import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="POS Products"
      eyebrow="Pos"
      description="Manage POS Products settings and records."
      endpoint="/admin/orders"
    />
  );
}
