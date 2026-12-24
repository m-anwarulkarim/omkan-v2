"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface PackageItem {
  id: string;
  name: string;
  currency: string;
  price_minor: number;
  duration_days: number;
  product_limit: number;
}

export default function SellerPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ packages: PackageItem[] }>("/seller/packages")
      .then((r) => setPackages(r.data?.packages ?? []))
      .catch(() => {});
  }, []);

  async function purchase(packageId: string) {
    setMsg(null);
    try {
      await apiFetch("/seller/packages/purchase", { method: "POST", body: JSON.stringify({ package_id: packageId }) });
      setMsg("Package subscription activated.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to purchase package");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Packages" eyebrow="Package" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <div className="grid gap-4 sm:grid-cols-3">
          {packages.length === 0 ? (
            <Card className="sm:col-span-3"><CardContent className="py-8 text-center text-xs text-muted-foreground">No seller packages configured yet.</CardContent></Card>
          ) : (
            packages.map((p) => (
              <Card key={p.id}>
                <CardHeader>
                  <CardTitle className="text-base">{p.name}</CardTitle>
                  <CardDescription>{p.duration_days} days · Limit {p.product_limit || "Unlimited"} products</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-2xl font-bold">{(p.price_minor / 100).toFixed(2)} {p.currency}</div>
                  <Button className="w-full" onClick={() => purchase(p.id)}>Purchase Package</Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </RoleSidebarShell>
  );
}
