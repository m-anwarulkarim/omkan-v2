"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { adminLinks } from "@/modules/navigation/panels";
import { RiderTable } from "@/modules/admin/components/riders/RiderTable";

export default function AdminRidersPage() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Delivery Riders" eyebrow="Admin Operations" navItems={adminLinks}>
      <RiderTable />
    </RoleSidebarShell>
  );
}
