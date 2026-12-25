"use client";

import Link from "next/link";
import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { DataLoading } from "@/components/feedback/data-loading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { useApiFetch } from "@/lib/hooks/use-api-fetch";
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
  const { data: products, isLoading, error, refetch } = useApiFetch<SellerProduct[]>("/seller/products");
  const [actionError, setActionError] = useState<string | null>(null);

  async function submitProduct(id: string) {
    setActionError(null);
    try {
      await apiFetch(`/seller/products/${id}/submit`, { method: "POST" });
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to submit product");
    }
  }

  async function deleteProduct(id: string) {
    setActionError(null);
    try {
      await apiFetch(`/seller/products/${id}`, { method: "DELETE" });
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete product");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title={title} eyebrow={eyebrow} navItems={sellerLinks}>
      <div className="space-y-4">
        {actionError && (
          <Alert variant="destructive">
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}
        <div className="flex justify-end">
          <Button asChild><Link href={createHref}>{createLabel}</Link></Button>
        </div>
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <DataLoading rows={5} columns={4} />
            ) : error ? (
              <DataLoadError message={error} onRetry={refetch} />
            ) : (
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
                {!products || products.length === 0 ? (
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
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
