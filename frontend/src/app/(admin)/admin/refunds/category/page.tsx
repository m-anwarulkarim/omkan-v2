import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Category Based Refund"
      eyebrow="Refunds"
      description="Manage Category Based Refund settings and records."
      endpoint="/admin/refunds"
    />
  );
}
