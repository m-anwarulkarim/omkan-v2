"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sellerLinks } from "@/modules/navigation/panels";

function SellerPreorderInner() {
  const searchParams = useSearchParams();
  const actionParam = searchParams.get("action");
  const tabParam = searchParams.get("tab") ?? (actionParam === "new" ? "new" : "home");
  const [tab, setTab] = useState(tabParam);
  const [depositPercent, setDepositPercent] = useState("30");

  useEffect(() => {
    setTab(tabParam);
  }, [tabParam]);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Preorder Workspace" eyebrow="Orders & Sales" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="home">Preorder Home</TabsTrigger>
          <TabsTrigger value="new">Add Preorder Product</TabsTrigger>
          <TabsTrigger value="products">Preorder Products</TabsTrigger>
          <TabsTrigger value="orders">All Orders</TabsTrigger>
          <TabsTrigger value="delayed-prepayment">Delayed Prepayment</TabsTrigger>
          <TabsTrigger value="delayed-final">Delayed Final</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="commission">Commission History</TabsTrigger>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="queries">Queries</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="home" className="mt-4 grid gap-4 sm:grid-cols-3">
          <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Active Preorders</CardTitle></CardHeader><CardContent className="text-2xl font-bold">0</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Prepayment Collected</CardTitle></CardHeader><CardContent className="text-2xl font-bold">৳0.00</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-muted-foreground">Pending Final Settlement</CardTitle></CardHeader><CardContent className="text-2xl font-bold">0</CardContent></Card>
        </TabsContent>

        <TabsContent value="new" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add New Preorder Product</CardTitle>
              <CardDescription>Configure prepayment deposit %, lead time, and release date.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Product Title</Label><Input placeholder="Imported Gadget Preorder" /></div>
              <div className="space-y-1.5"><Label>Prepayment Deposit (%)</Label><Input type="number" value={depositPercent} onChange={(e) => setDepositPercent(e.target.value)} /></div>
              <div className="sm:col-span-2"><Button>Create Preorder Listing</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        {["products", "orders", "delayed-prepayment", "delayed-final", "commission", "conversations", "queries", "reviews"].map((k) => (
          <TabsContent key={k} value={k} className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base capitalize">{k.replace("-", " ")}</CardTitle></CardHeader>
              <CardContent className="text-xs text-muted-foreground">No preorder records in this view yet.</CardContent>
            </Card>
          </TabsContent>
        ))}

        <TabsContent value="settings" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Preorder Settings</CardTitle></CardHeader>
            <CardContent className="flex max-w-sm gap-2">
              <Input type="number" value={depositPercent} onChange={(e) => setDepositPercent(e.target.value)} />
              <Button>Save Default Deposit %</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerPreorderPage() {
  return (
    <Suspense fallback={null}>
      <SellerPreorderInner />
    </Suspense>
  );
}
