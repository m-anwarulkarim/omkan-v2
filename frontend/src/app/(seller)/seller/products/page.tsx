"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  function load() {
    apiFetch<SellerProduct[]>("/seller/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/seller/products", {
      method: "POST",
      body: JSON.stringify({ name: name.trim(), slug: slug.trim() }),
    }).catch(() => {});
    setName("");
    setSlug("");
    load();
  }

  async function submitProduct(id: string) {
    await apiFetch(`/seller/products/${id}/submit`, { method: "POST" }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="My Products" eyebrow="Merchant Catalog" navItems={sellerLinks}>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Create Draft Product</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={createProduct} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="product-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
              <Button type="submit">Create Draft</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-xs text-slate-500">No products yet.</TableCell></TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-xs text-slate-500">{p.slug}</TableCell>
                      <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        {p.status === "draft" && (
                          <Button size="sm" variant="outline" onClick={() => submitProduct(p.id)}>Submit for Review</Button>
                        )}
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
