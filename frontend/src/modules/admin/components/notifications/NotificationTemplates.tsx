"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataLoading } from "@/components/feedback/data-loading";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { apiFetch } from "@/lib/api";

interface Template {
  id: string;
  type_code: string;
  channel: string;
  language_code: string;
  subject: string;
  body: string;
  is_active: boolean;
}

export function NotificationTemplates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Template | null>(null);

  function load() {
    setIsLoading(true);
    setError(null);
    apiFetch<Template[]>("/admin/notifications/templates")
      .then((r) => setTemplates(r.data ?? []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (isLoading) return <DataLoading rows={5} columns={4} />;
  if (error) return <DataLoadError message={error} onRetry={load} />;

  if (templates.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No notification templates found.</p>;
  }

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="text-sm font-medium">{t.type_code.replaceAll("_", " ")}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">{t.channel}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{t.language_code}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs">{t.subject || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={t.is_active ? "default" : "secondary"}>
                      {t.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => setEditing(t)}>
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editing && (
        <TemplateEditor
          template={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </>
  );
}

function TemplateEditor({
  template,
  onClose,
  onSaved,
}: {
  template: Template;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [subject, setSubject] = useState(template.subject);
  const [body, setBody] = useState(template.body);
  const [isActive, setIsActive] = useState(template.is_active);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await apiFetch(`/admin/notifications/templates/${template.id}`, {
        method: "PUT",
        body: JSON.stringify({ subject, body, is_active: isActive }),
      });
      onSaved();
    } catch {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Edit Template — {template.type_code.replaceAll("_", " ")} ({template.channel})
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="tpl-subject">Subject</Label>
            <Input id="tpl-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tpl-body">Body</Label>
            <Textarea id="tpl-body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} className="font-mono text-xs" />
            <p className="text-[10px] text-muted-foreground">
              Use {"{{variable}}"} placeholders. Available: {"{{user_name}}, {{order_number}}, {{amount}}"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="tpl-active" checked={isActive} onCheckedChange={setIsActive} />
            <Label htmlFor="tpl-active">Active</Label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save Template"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
