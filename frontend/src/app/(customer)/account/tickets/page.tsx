"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

interface Ticket {
  id: string;
  code: string;
  subject: string;
  status: string;
}

export default function CustomerTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  function load() {
    apiFetch<Ticket[]>("/account/tickets").then((r) => setTickets(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/account/tickets", {
      method: "POST",
      body: JSON.stringify({ subject: subject.trim(), body: body.trim() }),
    }).catch(() => {});
    setSubject("");
    setBody("");
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Support Tickets" eyebrow="Customer Portal" navItems={customerLinks}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Open a Ticket</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={createTicket} className="space-y-3">
              <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
              <Textarea placeholder="Describe your issue..." value={body} onChange={(e) => setBody(e.target.value)} required />
              <Button type="submit">Submit Ticket</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Your Tickets</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">No support tickets yet.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
                  <div>
                    <p className="font-semibold">{t.subject}</p>
                    <p className="text-slate-500">{t.code}</p>
                  </div>
                  <Badge variant="secondary">{t.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
