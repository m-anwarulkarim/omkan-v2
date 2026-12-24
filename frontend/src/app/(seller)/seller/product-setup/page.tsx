"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { sellerLinks } from "@/modules/navigation/panels";

function SellerProductSetupInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "notes";
  const [tab, setTab] = useState(initialTab);
  const [notes, setNotes] = useState<{ title: string; body: string }[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [sizeChartName, setSizeChartName] = useState("");
  const [labelText, setLabelText] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Product Setup" eyebrow="Catalog Setup" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="size-chart">Size Chart</TabsTrigger>
          <TabsTrigger value="custom-label">Custom Label</TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add New Note</CardTitle>
              <CardDescription>Create reusable warranty, shipping, or care notes for your products.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label>Note Title</Label>
                <Input placeholder="e.g. 7 Days Replacement Warranty" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Note Details</Label>
                <Textarea rows={3} placeholder="Explain terms..." value={noteBody} onChange={(e) => setNoteBody(e.target.value)} />
              </div>
              <Button
                onClick={() => {
                  if (!noteTitle.trim()) return;
                  setNotes([{ title: noteTitle.trim(), body: noteBody.trim() }, ...notes]);
                  setNoteTitle("");
                  setNoteBody("");
                }}
              >
                Save Note
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Note List ({notes.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {notes.length === 0 ? (
                <p className="text-xs text-muted-foreground">No seller notes added yet.</p>
              ) : (
                notes.map((n, i) => (
                  <div key={i} className="rounded-md border p-3">
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-xs text-muted-foreground">{n.body}</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="size-chart" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Size Chart</CardTitle>
              <CardDescription>Define measurement guides (S, M, L, XL) for apparel and footwear.</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Input placeholder="Size chart title (e.g. Men Panjabi Chart)" value={sizeChartName} onChange={(e) => setSizeChartName(e.target.value)} />
              <Button onClick={() => setSizeChartName("")}>Save Chart</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="custom-label" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Custom Label</CardTitle>
              <CardDescription>Configure badge labels shown on your product cards.</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Input placeholder="Label text (e.g. Eid Special)" value={labelText} onChange={(e) => setLabelText(e.target.value)} />
              <Button onClick={() => setLabelText("")}>Create Label</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerProductSetupPage() {
  return (
    <Suspense fallback={null}>
      <SellerProductSetupInner />
    </Suspense>
  );
}
