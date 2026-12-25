import { AuthGuard } from "@/lib/auth";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["customer", "seller", "rider", "admin", "super_admin"]}>
      {children}
    </AuthGuard>
  );
}
