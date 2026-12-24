"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export function SellerProductForm({
  title,
  eyebrow,
  description,
}: {
  title: string;
  eyebrow: string;
  description: string;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [descriptionText, setDescriptionText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const priceMinor = Math.round(Number(price || "0") * 100);
    const initialStock = Math.max(0, Number(stock || "0"));
    try {
      await apiFetch("/seller/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          description: descriptionText.trim(),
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
      setDescriptionText("");
      setMsg("Product draft created successfully.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to create product");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title={title} eyebrow={eyebrow} navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Product Name</Label>
                <Input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input placeholder="product-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>SKU (Optional)</Label>
                <Input placeholder="OMK-001" value={sku} onChange={(e) => setSku(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Price (BDT)</Label>
                  <Input type="number" step="0.01" placeholder="1250" value={price} onChange={(e) => setPrice(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Initial Stock</Label>
                  <Input type="number" placeholder="10" value={stock} onChange={(e) => setStock(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description</Label>
                <Textarea rows={4} placeholder="Product details..." value={descriptionText} onChange={(e) => setDescriptionText(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Save Product Draft</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
