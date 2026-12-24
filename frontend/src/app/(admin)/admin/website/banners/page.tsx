import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Banners & Sliders"
      eyebrow="Website"
      description="Manage Banners & Sliders settings and records."
      endpoint="/admin/settings"
    />
  );
}
