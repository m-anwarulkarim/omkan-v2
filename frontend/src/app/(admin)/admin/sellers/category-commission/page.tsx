import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Category Based Commission"
      eyebrow="Sellers"
      description="Manage Category Based Commission settings and records."
      endpoint="/admin/sellers"
    />
  );
}
