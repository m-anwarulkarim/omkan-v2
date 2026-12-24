"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

function SellerPOSInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "manager";
  const [tab, setTab] = useState(initialTab);
  const [products, setProducts] = useState<{ id: string; name: string; slug: string; status: string }[]>([]);
  const [orders, setOrders] = useState<{ id: string; order_number: string; status: string; total_minor: number; currency: string }[]>([]);
  const [thermalPrint, setThermalPrint] = useState(true);
  const [barcodeScan, setBarcodeScan] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    apiFetch<{ id: string; name: string; slug: string; status: string }[]>("/seller/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
    apiFetch<{ id: string; order_number: string; status: string; total_minor: number; currency: string }[]>("/seller/orders").then((r) => setOrders(r.data ?? [])).catch(() => {});
  }, []);

  async function openSession() {
    setMsg(null);
    try {
      await apiFetch("/seller/pos/sessions", { method: "POST", body: JSON.stringify({}) });
      setMsg("POS register session opened.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "POS module is disabled or unavailable");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="POS System" eyebrow="Orders & Sales" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="manager">POS Manager</TabsTrigger>
            <TabsTrigger value="config">POS Configuration</TabsTrigger>
            <TabsTrigger value="orders">POS Orders</TabsTrigger>
            <TabsTrigger value="products">POS Products</TabsTrigger>
          </TabsList>

          <TabsContent value="manager" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Point of Sale Terminal</CardTitle>
                <CardDescription>Open a counter session and process in-store walk-in sales.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button onClick={openSession}>Open POS Session</Button>
                  <Input className="max-w-xs" placeholder="Scan barcode or search SKU..." />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="config" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">POS Configuration</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Thermal 80mm Receipt Auto-Print</Label>
                  <Switch checked={thermalPrint} onCheckedChange={setThermalPrint} />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Enable Barcode Scanner Input</Label>
                  <Switch checked={barcodeScan} onCheckedChange={setBarcodeScan} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Order #</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {orders.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">No POS orders yet.</TableCell></TableRow>
                    ) : (
                      orders.map((o) => (
                        <TableRow key={o.id}>
                          <TableCell className="font-medium">{o.order_number}</TableCell>
                          <TableCell><Badge variant="secondary">{o.status}</Badge></TableCell>
                          <TableCell>{(o.total_minor / 100).toFixed(2)} {o.currency}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Slug</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {products.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">No products available for POS.</TableCell></TableRow>
                    ) : (
                      products.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{p.slug}</TableCell>
                          <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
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

export default function SellerPOSPage() {
  return (
    <Suspense fallback={null}>
      <SellerPOSInner />
    </Suspense>
  );
}
