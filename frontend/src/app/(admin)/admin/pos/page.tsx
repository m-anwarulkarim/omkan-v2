"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export default function AdminPOSPage() {
  const [cash, setCash] = useState("500");
  const [msg, setMsg] = useState<string | null>(null);

  async function openSession(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ id: string }>("/admin/pos/sessions", {
        method: "POST",
        body: JSON.stringify({ opening_cash_minor: Math.round(Number(cash) * 100), currency: "BDT" }),
      });
      setMsg(`POS Session opened (${res.data.id.slice(0, 8)})`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not open POS session");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="POS System" eyebrow="Counter Sales" navItems={adminLinks}>
      <Card className="max-w-lg">
        <CardHeader><CardTitle className="text-sm">Open Counter POS Session</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={openSession} className="flex gap-2">
            <Input type="number" step="0.01" value={cash} onChange={(e) => setCash(e.target.value)} placeholder="Opening Cash (BDT)" />
            <Button type="submit">Open Register</Button>
          </form>
          {msg && <p className="mt-2 text-xs text-emerald-600">{msg}</p>}
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
