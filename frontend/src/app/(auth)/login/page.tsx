"use client";

import { LoginForm } from "@/modules/auth/components/LoginForm";

export default function CustomerLoginPage() {
  return (
    <LoginForm
      title="Sign in to OMKAN"
      description="Shop, track orders, earn club points, and more."
      accentColor="text-emerald-600"
      accentHover="bg-emerald-600 hover:bg-emerald-700"
      redirectPath="/account"
      requiredRoles={["customer", "seller", "rider", "admin", "super_admin"]}
      demo={{ email: "customer@omkan.demo", password: "Customer@12345678" }}
      showRegisterLink
      showOtpLink
      otherPanelLinks={[
        { label: "Admin Login", href: "/login/admin" },
        { label: "Seller Login", href: "/login/seller" },
        { label: "Rider Login", href: "/login/rider" },
      ]}
    />
  );
}
