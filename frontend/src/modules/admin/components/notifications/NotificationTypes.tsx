"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { DataLoading } from "@/components/feedback/data-loading";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { apiFetch } from "@/lib/api";

interface NotificationType {
  id: string;
  code: string;
  default_channel: string;
  is_enabled: boolean;
}

export function NotificationTypes() {
  const [types, setTypes] = useState<NotificationType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function load() {
    setIsLoading(true);
    setError(null);
    apiFetch<NotificationType[]>("/admin/notifications/types")
      .then((r) => setTypes(r.data ?? []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function toggle(id: string, enabled: boolean) {
    setTypes((prev) => prev.map((t) => (t.id === id ? { ...t, is_enabled: enabled } : t)));
    await apiFetch(`/admin/notifications/types/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_enabled: enabled }),
    }).catch(() => {
      setTypes((prev) => prev.map((t) => (t.id === id ? { ...t, is_enabled: !enabled } : t)));
    });
  }

  if (isLoading) return <DataLoading rows={4} columns={3} />;
  if (error) return <DataLoadError message={error} onRetry={load} />;

  if (types.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No notification types configured yet.</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {types.map((t) => (
        <Card key={t.id} className="transition-shadow hover:shadow-md">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{t.code.replaceAll("_", " ")}</p>
              <Badge variant="outline" className="mt-1 text-[10px]">
                {t.default_channel}
              </Badge>
            </div>
            <Switch checked={t.is_enabled} onCheckedChange={(v) => toggle(t.id, v)} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
