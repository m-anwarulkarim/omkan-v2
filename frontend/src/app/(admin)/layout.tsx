import { AuthGuard } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["admin", "super_admin"]} loginPath="/login/admin">
      {children}
    </AuthGuard>
  );
}
