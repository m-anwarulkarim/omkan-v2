"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function AccountPage() {
  const [profile, setProfile] = useState<{ name?: string; email?: string } | null>(null);
  const [walletMinor, setWalletMinor] = useState(0);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    apiFetch<{ name?: string; email?: string }>("/me/profile").then((r) => setProfile(r.data)).catch(() => {});
    apiFetch<{ balance_minor: number }>("/account/wallet").then((r) => setWalletMinor(r.data.balance_minor ?? 0)).catch(() => {});
    apiFetch<{ points_balance: number }>("/account/club-points").then((r) => setPoints(r.data.points_balance ?? 0)).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Customer" title="Account Overview" eyebrow="Customer Portal" navItems={customerLinks}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-slate-500">Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{profile?.name ?? "Guest / Sign in required"}</p>
            <p className="text-xs text-slate-500">{profile?.email ?? ""}</p>
            {!profile && (
              <Button size="sm" asChild className="mt-3">
                <Link href="/login">Sign In</Link>
              </Button>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-slate-500">Wallet Balance</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{(walletMinor / 100).toFixed(2)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-slate-500">Club Points</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{points}</CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
