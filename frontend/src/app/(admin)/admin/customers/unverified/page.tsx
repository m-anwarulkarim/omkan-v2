import { AdminModulePage } from "@/modules/admin/components/AdminModulePage";

export default function Page() {
  return (
    <AdminModulePage
      title="Unverified Customers"
      eyebrow="Customers"
      description="Manage Unverified Customers settings and records."
      endpoint="/admin/users"
    />
  );
}
