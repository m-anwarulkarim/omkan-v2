"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export interface SettingField {
  key: string;
  label: string;
  placeholder?: string;
}

export function AdminSettingsPanel({
  title,
  eyebrow,
  description,
  fields,
}: {
  title: string;
  eyebrow: string;
  description: string;
  fields: SettingField[];
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Record<string, string>>("/admin/settings")
      .then((r) => setValues(r.data ?? {}))
      .catch(() => {});
  }, []);

  async function saveField(key: string) {
    setMsg(null);
    try {
      await apiFetch("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ key, value: values[key] ?? "" }),
      });
      setMsg(`Saved ${key}`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title={title} eyebrow={eyebrow} navItems={adminLinks}>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="text-xs text-slate-500">{description}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label className="text-xs">{f.label}</Label>
              <div className="flex gap-2">
                <Input
                  value={values[f.key] ?? ""}
                  placeholder={f.placeholder ?? ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                />
                <Button type="button" size="sm" onClick={() => saveField(f.key)}>Save</Button>
              </div>
            </div>
          ))}
          {msg && <p className="text-xs font-medium text-emerald-600">{msg}</p>}
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
