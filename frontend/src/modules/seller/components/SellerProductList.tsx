"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export function SellerProductList({
  title,
  eyebrow,
  createHref,
  createLabel,
}: {
  title: string;
  eyebrow: string;
  createHref: string;
  createLabel: string;
}) {
  const [products, setProducts] = useState<SellerProduct[]>([]);

  const load = useCallback(() => {
    apiFetch<SellerProduct[]>("/seller/products").then((r) => setProducts(r.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submitProduct(id: string) {
    await apiFetch(`/seller/products/${id}/submit`, { method: "POST" }).catch(() => {});
    load();
  }

  async function deleteProduct(id: string) {
    await apiFetch(`/seller/products/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title={title} eyebrow={eyebrow} navItems={sellerLinks}>
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button asChild><Link href={createHref}>{createLabel}</Link></Button>
        </div>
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
                  <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No products yet.</TableCell></TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.slug}</TableCell>
                      <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                      <TableCell className="space-x-2 text-right">
                        {p.status === "draft" && (
                          <Button size="sm" variant="outline" onClick={() => submitProduct(p.id)}>Submit</Button>
                        )}
                        <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deleteProduct(p.id)}>Delete</Button>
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
