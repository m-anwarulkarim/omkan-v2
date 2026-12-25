import { AuthGuard } from "@/lib/auth";

export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["rider", "admin", "super_admin"]}>
      {children}
    </AuthGuard>
  );
}
