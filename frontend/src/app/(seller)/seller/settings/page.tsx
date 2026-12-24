"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerSettingsPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ name?: string; description?: string; slug?: string }>("/seller/shop")
      .then((r) => {
        if (r.data) {
          setName(r.data.name ?? "");
          setDescription(r.data.description ?? "");
          setSlug(r.data.slug ?? "");
        }
      })
      .catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/seller/shop", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });
      setMsg("Shop settings updated successfully.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to update shop settings");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Shop Settings" eyebrow="Settings" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basic Shop Information</CardTitle>
            <CardDescription>Update your public store name and description.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-4 max-w-xl">
              <div className="space-y-1.5">
                <Label>Shop Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Shop Slug</Label>
                <Input value={slug} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Shop Description</Label>
                <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <Button type="submit">Save Shop Settings</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
