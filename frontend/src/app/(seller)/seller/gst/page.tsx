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

function SellerGSTInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "hsn";
  const [tab, setTab] = useState(initialTab);
  const [hsnCode, setHsnCode] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <RoleSidebarShell roleLabel="Seller" title="GST & HSN System" eyebrow="Settings" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="hsn">HSN Assign</TabsTrigger>
          <TabsTrigger value="wholesale">Wholesale Products</TabsTrigger>
          <TabsTrigger value="preorder">Preorder Products</TabsTrigger>
          <TabsTrigger value="auction">Auction Products</TabsTrigger>
        </TabsList>

        {["hsn", "wholesale", "preorder", "auction"].map((k) => (
          <TabsContent key={k} value={k} className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base capitalize">{k === "hsn" ? "HSN Assign" : `${k} Products HSN`}</CardTitle>
                <CardDescription>Assign HSN/GST tax codes to your {k === "hsn" ? "standard" : k} catalog items.</CardDescription>
              </CardHeader>
              <CardContent className="flex max-w-md items-end gap-2">
                <div className="flex-1 space-y-1.5">
                  <Label>HSN Code</Label>
                  <Input placeholder="e.g. 62052000" value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} />
                </div>
                <Button onClick={() => setHsnCode("")}>Assign HSN</Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerGSTPage() {
  return (
    <Suspense fallback={null}>
      <SellerGSTInner />
    </Suspense>
  );
}
