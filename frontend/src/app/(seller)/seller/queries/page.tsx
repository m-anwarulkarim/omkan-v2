"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface QueryRow {
  id: string;
  product_name: string;
  question: string;
  answer: string;
}

export default function SellerQueriesPage() {
  const [queries, setQueries] = useState<QueryRow[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  function load() {
    apiFetch<QueryRow[]>("/seller/queries").then((r) => setQueries(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function answerQuery(id: string) {
    const answer = (answers[id] ?? "").trim();
    if (!answer) return;
    await apiFetch(`/seller/queries/${id}/answer`, { method: "POST", body: JSON.stringify({ answer }) }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Seller" title="Product Queries" eyebrow="Support & Communication" navItems={sellerLinks}>
      <div className="space-y-3">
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
                <Input placeholder={q.answer || "Write your reply..."} value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                <Button size="sm" onClick={() => answerQuery(q.id)}>Reply</Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </RoleSidebarShell>
  );
}
