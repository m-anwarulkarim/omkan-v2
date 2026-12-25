"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { adminLinks } from "@/modules/navigation/panels";
import { SellerTable } from "@/modules/admin/components/sellers/SellerTable";

export default function AdminSellersPage() {
  return (
    <RoleSidebarShell roleLabel="Admin" title="Sellers & KYC Verification" eyebrow="Merchant Control" navItems={adminLinks}>
      <SellerTable />
    </RoleSidebarShell>
  );
}
