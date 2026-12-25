"use client";

import { LoginForm } from "@/modules/auth/components/LoginForm";

export default function SellerLoginPage() {
  return (
    <LoginForm
      title="Seller Panel Login"
      description="Manage your shop, products, and orders on OMKAN."
      accentColor="text-blue-600"
      accentHover="bg-blue-600 hover:bg-blue-700"
      redirectPath="/seller"
      requiredRoles={["seller"]}
      demo={{ email: "seller@omkan.demo", password: "Seller@12345678" }}
      otherPanelLinks={[
        { label: "Customer Login", href: "/login" },
        { label: "Admin Login", href: "/login/admin" },
        { label: "Rider Login", href: "/login/rider" },
      ]}
    />
  );
}
