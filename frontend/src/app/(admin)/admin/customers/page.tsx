"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { adminLinks } from "@/modules/navigation/panels";
import { CustomerTable } from "@/modules/admin/components/customers/CustomerTable";

export default function AdminCustomersPage() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Customers & Users" eyebrow="User Management" navItems={adminLinks}>
      <CustomerTable />
    </RoleSidebarShell>
  );
}
