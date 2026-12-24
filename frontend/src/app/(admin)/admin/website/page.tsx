"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminWebsiteCMSPage() {
  const [slug, setSlug] = useState("about-us");
  const [title, setTitle] = useState("About OMKAN");
  const [content, setContent] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function savePage(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/admin/pages", {
        method: "POST",
        body: JSON.stringify({ slug: slug.trim(), title: title.trim(), content }),
      });
      setMsg("CMS page saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save CMS page");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Website & CMS Pages" eyebrow="Appearance & Content" navItems={adminLinks}>
      <Card className="max-w-2xl">
        <CardHeader><CardTitle className="text-sm">Create / Update CMS Page</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={savePage} className="space-y-3">
            <Input placeholder="page-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
            <Input placeholder="Page Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <Textarea rows={5} placeholder="HTML / Markdown content..." value={content} onChange={(e) => setContent(e.target.value)} />
            <Button type="submit">Save CMS Page</Button>
            {msg && <p className="text-xs text-emerald-600">{msg}</p>}
          </form>
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
