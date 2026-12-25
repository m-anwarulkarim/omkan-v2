"use client";

import { LoginForm } from "@/modules/auth/components/LoginForm";

export default function RiderLoginPage() {
  return (
    <LoginForm
      title="Rider Panel Login"
      description="Deliveries, routes, and earnings — all in one place."
      accentColor="text-orange-600"
      accentHover="bg-orange-600 hover:bg-orange-700"
      redirectPath="/rider"
      requiredRoles={["rider"]}
      demo={{ email: "rider@omkan.demo", password: "Rider@12345678" }}
      otherPanelLinks={[
        { label: "Customer Login", href: "/login" },
        { label: "Admin Login", href: "/login/admin" },
        { label: "Seller Login", href: "/login/seller" },
      ]}
    />
  );
}
