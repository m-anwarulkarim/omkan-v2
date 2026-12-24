"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerBulkUploadPage() {
  const [csvText, setCsvText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function upload() {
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
    setMsg(`Bulk upload completed: ${created} product(s) created.`);
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Product Bulk Upload" eyebrow="Product Operation" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">CSV Product Bulk Upload</CardTitle>
            <CardDescription>Format: name,slug,sku,currency,price_minor,stock</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea rows={7} placeholder="Sample Shirt,sample-shirt,SKU-001,BDT,120000,25" value={csvText} onChange={(e) => setCsvText(e.target.value)} />
            <Button onClick={upload}>Upload CSV Batch</Button>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
