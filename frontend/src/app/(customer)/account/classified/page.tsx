"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerClassifiedPage() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/account/classified", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), price_minor: Math.round(Number(price || "0") * 100), currency: "BDT" }),
      });
      setTitle("");
      setPrice("");
      setMsg("Classified listing submitted.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to submit classified");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Classified Products" eyebrow="Shopping" navItems={customerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Post Classified Listing</CardTitle>
            <CardDescription>List pre-owned or local classified items for marketplace buyers.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Listing title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input type="number" step="0.01" placeholder="Price (BDT)" value={price} onChange={(e) => setPrice(e.target.value)} required />
              <Button type="submit">Publish Ad</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
