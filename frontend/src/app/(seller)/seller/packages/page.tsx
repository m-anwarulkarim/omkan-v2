"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface PackageItem {
  id: string;
  code: string;
  name: string;
  currency: string;
  price_minor: number;
  duration_days: number;
  product_limit: number;
}

interface SubItem {
  id: string;
  package_name: string;
  starts_at: string;
  ends_at: string;
  status: string;
}

function SellerPackagesInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "packages";
  const [tab, setTab] = useState(initialTab);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [subs, setSubs] = useState<SubItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  function load() {
    apiFetch<{ packages: PackageItem[]; subscriptions: SubItem[] }>("/seller/packages")
      .then((r) => {
        setPackages(r.data?.packages ?? []);
        setSubs(r.data?.subscriptions ?? []);
      })
      .catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function purchase(packageId: string) {
    setMsg(null);
    try {
      await apiFetch("/seller/packages/purchase", {
        method: "POST",
        body: JSON.stringify({ package_id: packageId }),
      });
      setMsg("Package subscription activated.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to purchase package");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Seller Packages" eyebrow="Settings" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="packages">Packages</TabsTrigger>
            <TabsTrigger value="history">Purchase Packages ({subs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="packages" className="mt-4 grid gap-4 sm:grid-cols-3">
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
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Package</TableHead><TableHead>Status</TableHead><TableHead>Ends At</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {subs.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">No package purchases yet.</TableCell></TableRow>
                    ) : (
                      subs.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.package_name}</TableCell>
                          <TableCell><Badge variant="secondary">{s.status}</Badge></TableCell>
                          <TableCell className="text-xs text-muted-foreground">{new Date(s.ends_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleSidebarShell>
  );
}

export default function SellerPackagesPage() {
  return (
    <Suspense fallback={null}>
      <SellerPackagesInner />
    </Suspense>
  );
}
