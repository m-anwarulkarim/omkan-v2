import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Classified Packages"
      eyebrow="Classified"
      description="Manage Classified Packages settings and records."
      endpoint="/catalog/classified"
    />
  );
}
