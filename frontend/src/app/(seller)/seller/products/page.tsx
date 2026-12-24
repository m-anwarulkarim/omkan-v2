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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  status: string;
  created_at?: string;
}

function SellerProductsInner() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type") ?? "all";
  const tabParam = searchParams.get("tab") ?? (searchParams.get("action") === "new" ? "create" : "list");

  const [tab, setTab] = useState(tabParam === "bulk" ? "bulk" : tabParam === "create" ? "create" : "list");
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [description, setDescription] = useState("");
  const [csvText, setCsvText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setTab(tabParam === "bulk" ? "bulk" : tabParam === "create" ? "create" : "list");
  }, [tabParam]);

  function load() {
    apiFetch<SellerProduct[]>("/seller/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const priceMinor = Math.round(Number(price || "0") * 100);
    const initialStock = Math.max(0, Number(stock || "0"));
    try {
      await apiFetch("/seller/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          description: description.trim(),
          sku: sku.trim().toUpperCase() || undefined,
          currency: "BDT",
          price_minor: priceMinor > 0 ? priceMinor : undefined,
          initial_stock: initialStock,
        }),
      });
      setName("");
      setSlug("");
      setSku("");
      setPrice("");
      setDescription("");
      setNotice(`Created ${typeParam === "all" ? "standard" : typeParam} product draft.`);
      setTab("list");
      load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to create product");
    }
  }

  async function submitProduct(id: string) {
    await apiFetch(`/seller/products/${id}/submit`, { method: "POST" }).catch(() => {});
    load();
  }

  async function deleteProduct(id: string) {
    await apiFetch(`/seller/products/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Seller Products" eyebrow="Product Management" navItems={sellerLinks}>
      <div className="space-y-6">
        {notice && (
          <Alert>
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="list">All Products ({products.length})</TabsTrigger>
            <TabsTrigger value="create">
              Add {typeParam === "digital" ? "Digital" : typeParam === "auction" ? "Auction" : typeParam === "wholesale" ? "Wholesale" : "New"} Product
            </TabsTrigger>
            <TabsTrigger value="bulk">Product Bulk Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">
                          No products yet. Create your first product from the Add New Product tab.
                        </TableCell>
                      </TableRow>
                    ) : (
                      products.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{p.slug}</TableCell>
                          <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                          <TableCell className="space-x-2 text-right">
                            {p.status === "draft" && (
                              <Button size="sm" variant="outline" onClick={() => submitProduct(p.id)}>
                                Submit for Review
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deleteProduct(p.id)}>
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Add New {typeParam === "digital" ? "Digital" : typeParam === "auction" ? "Auction" : typeParam === "wholesale" ? "Wholesale" : ""} Product
                </CardTitle>
                <CardDescription>Create a draft listing with SKU, pricing, and opening inventory.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={createProduct} className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-name">Product Name</Label>
                    <Input id="prod-name" placeholder="Royal Panjabi" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-slug">Slug</Label>
                    <Input id="prod-slug" placeholder="royal-panjabi" value={slug} onChange={(e) => setSlug(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-sku">SKU (Optional)</Label>
                    <Input id="prod-sku" placeholder="OMK-001" value={sku} onChange={(e) => setSku(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="prod-price">Price (BDT)</Label>
                      <Input id="prod-price" type="number" step="0.01" placeholder="1250" value={price} onChange={(e) => setPrice(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="prod-stock">Initial Stock</Label>
                      <Input id="prod-stock" type="number" placeholder="10" value={stock} onChange={(e) => setStock(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="prod-desc">Description</Label>
                    <Textarea id="prod-desc" rows={4} placeholder="Product details, fabric, warranty..." value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="submit">Save Product Draft</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bulk" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Product Bulk Upload (CSV)</CardTitle>
                <CardDescription>Paste CSV lines (`name,slug,sku,currency,price_minor,stock`) to import multiple products.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  rows={6}
                  placeholder="Sample Shirt,sample-shirt,SKU-001,BDT,120000,25"
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                />
                <Button
                  onClick={async () => {
                    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                    let created = 0;
                    for (const line of lines) {
                      const [n, sl, sk, cur, pr, st] = line.split(",").map((v) => v.trim());
                      if (!n || !sl) continue;
                      await apiFetch("/seller/products", {
                        method: "POST",
                        body: JSON.stringify({
                          name: n,
                          slug: sl,
                          sku: sk || undefined,
                          currency: cur || "BDT",
                          price_minor: Number(pr) || undefined,
                          initial_stock: Number(st) || 0,
                        }),
                      }).then(() => { created += 1; }).catch(() => {});
                    }
                    setNotice(`Bulk upload completed: ${created} product(s) created.`);
                    load();
                  }}
                >
                  Upload CSV Batch
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleSidebarShell>
  );
}

export default function SellerProductsPage() {
  return (
    <Suspense fallback={null}>
      <SellerProductsInner />
    </Suspense>
  );
}
