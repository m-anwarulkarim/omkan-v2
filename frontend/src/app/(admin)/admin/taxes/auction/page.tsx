import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Auction Products"
      eyebrow="Taxes"
      description="Manage Auction Products settings and records."
      endpoint="/admin/settings"
    />
  );
}
