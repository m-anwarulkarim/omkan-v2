"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SellerRefund {
  id: string;
  order_id: string;
  amount_minor: number;
  currency: string;
  status: string;
  created_at: string;
}

function SellerRefundsInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "requests";
  const [tab, setTab] = useState(initialTab);
  const [refunds, setRefunds] = useState<SellerRefund[]>([]);
  const [autoAccept, setAutoAccept] = useState(false);
  const [windowDays, setWindowDays] = useState("7");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    apiFetch<SellerRefund[]>("/seller/refunds").then((r) => setRefunds(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Refunds" eyebrow="Orders & Sales" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="requests">Received Refund Request ({refunds.length})</TabsTrigger>
          <TabsTrigger value="config">Refund Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Refund ID</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {refunds.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No refund requests received.</TableCell></TableRow>
                  ) : (
                    refunds.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-xs">{r.id.slice(0, 8)}</TableCell>
                        <TableCell className="font-mono text-xs">{r.order_id.slice(0, 8)}</TableCell>
                        <TableCell>{(r.amount_minor / 100).toFixed(2)} {r.currency}</TableCell>
                        <TableCell><Badge variant="secondary">{r.status}</Badge></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Refund Configuration</CardTitle>
              <CardDescription>Set return window and seller-level refund approval rules.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5 max-w-xs">
                <Label>Return Window (Days)</Label>
                <Input type="number" value={windowDays} onChange={(e) => setWindowDays(e.target.value)} />
              </div>
              <div className="flex items-center justify-between max-w-md">
                <Label>Auto-approve damaged-on-arrival claims</Label>
                <Switch checked={autoAccept} onCheckedChange={setAutoAccept} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerRefundsPage() {
  return (
    <Suspense fallback={null}>
      <SellerRefundsInner />
    </Suspense>
  );
}
