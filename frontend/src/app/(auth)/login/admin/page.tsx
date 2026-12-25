"use client";

import { LoginForm } from "@/modules/auth/components/LoginForm";

export default function AdminLoginPage() {
  return (
    <LoginForm
      title="Admin Panel Login"
      description="OMKAN administration and management dashboard."
      accentColor="text-rose-600"
      accentHover="bg-rose-600 hover:bg-rose-700"
      redirectPath="/admin"
      requiredRoles={["admin", "super_admin"]}
      demo={{ email: "admin@omkan.demo", password: "Admin@12345678" }}
      otherPanelLinks={[
        { label: "Customer Login", href: "/login" },
        { label: "Seller Login", href: "/login/seller" },
        { label: "Rider Login", href: "/login/rider" },
      ]}
    />
  );
}
