"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  status: string;
}

function AdminProductsInner() {
  const params = useSearchParams();
  const scope = params.get("scope");
  const pType = params.get("type");
  const tab = params.get("tab");

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [csvText, setCsvText] = useState("Sample Shirt,sample-shirt,SKU-001,BDT,120000,25");
  const [msg, setMsg] = useState<string | null>(null);

  function load() {
    apiFetch<AdminProduct[]>("/admin/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, [scope, pType, tab]);

  async function decide(id: string, decision: "approved" | "rejected") {
    await apiFetch(`/admin/products/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    }).catch(() => {});
    load();
  }

  async function importCsv() {
    setMsg(null);
    const payload = "name,slug,sku,currency,price_minor,stock\n" + csvText.trim();
    try {
      const res = await fetch("/api/v1/admin/products/bulk-import", {
        method: "POST",
        headers: { "Content-Type": "text/csv" },
        credentials: "include",
        body: payload,
      });
      const data = await res.json();
      setMsg(res.ok ? `Imported ${data.data?.imported ?? 0} product(s).` : data.error ?? "Import failed");
      load();
    } catch {
      setMsg("Import request failed.");
    }
  }

  const label = pType ? `${pType} products` : scope ? `${scope} products` : tab === "bulk" ? "Bulk Import/Export" : "All Products";

  return (
    <RoleSidebarShell roleLabel="Admin" title={`Products · ${label}`} eyebrow="Catalog Control" navItems={adminLinks}>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Bulk CSV Product Import</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Textarea rows={3} value={csvText} onChange={(e) => setCsvText(e.target.value)} className="font-mono text-xs" />
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={importCsv}>Import CSV</Button>
              {msg && <span className="text-xs text-emerald-600">{msg}</span>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Moderation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-xs text-slate-500">No products found.</TableCell></TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-xs text-slate-500">{p.slug}</TableCell>
                      <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                      <TableCell className="space-x-2 text-right">
                        <Button size="sm" onClick={() => decide(p.id, "approved")}>Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => decide(p.id, "rejected")}>Reject</Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading products...</div>}>
      <AdminProductsInner />
    </Suspense>
  );
}
