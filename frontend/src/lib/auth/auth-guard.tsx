"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "./auth-context";
import type { UserRole } from "./types";

interface AuthGuardProps {
  allowedRoles?: UserRole[];
  loginPath?: string;
  children: ReactNode;
}

function AuthGuardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-4 px-6">
        <Skeleton className="mx-auto h-10 w-10 rounded-xl" />
        <Skeleton className="mx-auto h-4 w-48" />
        <Skeleton className="mx-auto h-3 w-32" />
      </div>
    </div>
  );
}

export function AuthGuard({ allowedRoles, loginPath = "/login", children }: AuthGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace(loginPath);
      return;
    }

    if (allowedRoles && user) {
      const hasRole = user.roles.some((r) => allowedRoles.includes(r));
      if (!hasRole) {
        router.replace("/unauthorized");
      }
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, router]);

  if (isLoading) {
    return <AuthGuardSkeleton />;
  }

  if (!isAuthenticated) {
    return <AuthGuardSkeleton />;
  }

  if (allowedRoles && user) {
    const hasRole = user.roles.some((r) => allowedRoles.includes(r));
    if (!hasRole) {
      return <AuthGuardSkeleton />;
    }
  }

  return <>{children}</>;
}
