"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  function load() {
    apiFetch<{ id: string; name: string; slug: string }[]>("/catalog/categories").then((r) => setItems(r.data ?? [])).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/admin/categories", { method: "POST", body: JSON.stringify({ name: name.trim(), slug: slug.trim(), sort_order: 0 }) }).catch(() => {});
    setName("");
    setSlug("");
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Categories" eyebrow="Catalog Control" navItems={adminLinks}>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Add Category</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={create} className="grid gap-3 sm:grid-cols-3">
              <Input placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="category-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
              <Button type="submit">Create Category</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Slug</TableHead></TableRow></TableHeader>
              <TableBody>
                {items.map((c) => (<TableRow key={c.id}><TableCell>{c.name}</TableCell><TableCell className="text-xs text-slate-500">{c.slug}</TableCell></TableRow>))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
