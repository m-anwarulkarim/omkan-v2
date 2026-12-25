"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";

export function BroadcastForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [role, setRole] = useState("customer");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  async function send() {
    if (!body.trim()) return;
    setSending(true);
    setResult(null);
    try {
      const res = await apiFetch<{ sent: number }>("/admin/notifications/broadcast", {
        method: "POST",
        body: JSON.stringify({ title: title.trim() || undefined, body: body.trim(), role }),
      });
      setResult({ ok: true, message: `Broadcast sent to ${res.data?.sent ?? 0} user(s).` });
      setTitle("");
      setBody("");
    } catch (err: unknown) {
      setResult({ ok: false, message: err instanceof Error ? err.message : "Failed to send broadcast." });
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-sm">Send Broadcast Notification</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="bc-role">Target Role</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger id="bc-role" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="seller">Seller</SelectItem>
              <SelectItem value="rider">Rider</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bc-title">Title (optional)</Label>
          <Input id="bc-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bc-body">Message</Label>
          <Textarea id="bc-body" rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your broadcast message…" />
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={send} disabled={sending || !body.trim()}>
            {sending ? "Sending…" : "Send Broadcast"}
          </Button>
          {result && (
            <span className={`text-xs ${result.ok ? "text-emerald-600" : "text-destructive"}`}>
              {result.message}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
