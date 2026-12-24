"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface QueryRow {
  id: string;
  product_name: string;
  question: string;
  answer: string;
  status: string;
}

interface ConvRow {
  id: string;
  subject: string;
  status: string;
  updated_at: string;
}

function SellerSupportInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "tickets";
  const [tab, setTab] = useState(initialTab);
  const [queries, setQueries] = useState<QueryRow[]>([]);
  const [convs, setConvs] = useState<ConvRow[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [ticketSubj, setTicketSubj] = useState("");
  const [ticketBody, setTicketBody] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  function load() {
    apiFetch<QueryRow[]>("/seller/queries").then((r) => setQueries(r.data ?? [])).catch(() => {});
    apiFetch<ConvRow[]>("/seller/conversations").then((r) => setConvs(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function answerQuery(id: string) {
    const answer = (answers[id] ?? "").trim();
    if (!answer) return;
    await apiFetch(`/seller/queries/${id}/answer`, {
      method: "POST",
      body: JSON.stringify({ answer }),
    }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Support & Communication" eyebrow="Communication" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="conversations">Conversations ({convs.length})</TabsTrigger>
          <TabsTrigger value="queries">Product Queries ({queries.length})</TabsTrigger>
          <TabsTrigger value="tickets">Support Ticket</TabsTrigger>
        </TabsList>

        <TabsContent value="conversations" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead></TableRow></TableHeader>
                <TableBody>
                  {convs.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No customer conversations yet.</TableCell></TableRow>
                  ) : (
                    convs.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.subject}</TableCell>
                        <TableCell><Badge variant="secondary">{c.status}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{new Date(c.updated_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="queries" className="mt-4 space-y-3">
          {queries.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">No customer product queries yet.</CardContent></Card>
          ) : (
            queries.map((q) => (
              <Card key={q.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{q.product_name}</CardTitle>
                  <CardDescription>{q.question}</CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Input
                    placeholder={q.answer || "Write your reply..."}
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  />
                  <Button size="sm" onClick={() => answerQuery(q.id)}>Reply</Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="tickets" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Open Seller Support Ticket</CardTitle>
              <CardDescription>Contact platform administrators for account, payout, or order assistance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Ticket Subject" value={ticketSubj} onChange={(e) => setTicketSubj(e.target.value)} />
              <Textarea rows={4} placeholder="Describe your issue..." value={ticketBody} onChange={(e) => setTicketBody(e.target.value)} />
              <Button onClick={() => { setTicketSubj(""); setTicketBody(""); }}>Submit Ticket</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerSupportPage() {
  return (
    <Suspense fallback={null}>
      <SellerSupportInner />
    </Suspense>
  );
}
