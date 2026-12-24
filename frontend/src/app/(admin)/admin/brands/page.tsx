"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminBrandsPage() {
  const [items, setItems] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  function load() {
    apiFetch<{ id: string; name: string; slug: string }[]>("/catalog/brands").then((r) => setItems(r.data ?? [])).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/admin/brands", { method: "POST", body: JSON.stringify({ name: name.trim(), slug: slug.trim() }) }).catch(() => {});
    setName("");
    setSlug("");
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Brands" eyebrow="Catalog Control" navItems={adminLinks}>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Add Brand</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={create} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Brand Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="brand-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
              <Button type="submit">Create Brand</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Slug</TableHead></TableRow></TableHeader>
              <TableBody>
                {items.map((b) => (<TableRow key={b.id}><TableCell>{b.name}</TableCell><TableCell className="text-xs text-slate-500">{b.slug}</TableCell></TableRow>))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
