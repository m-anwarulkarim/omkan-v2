import { AuthGuard } from "@/lib/auth";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["seller", "admin", "super_admin"]} loginPath="/login/seller">
      {children}
    </AuthGuard>
  );
}
