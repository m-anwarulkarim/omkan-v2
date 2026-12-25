"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { adminLinks } from "@/modules/navigation/panels";
import { OrderTable } from "@/modules/admin/components/orders/OrderTable";

export default function AdminOrdersPage() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Orders & Fulfillment" eyebrow="Admin Operations" navItems={adminLinks}>
      <OrderTable />
    </RoleSidebarShell>
  );
}
