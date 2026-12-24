"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface PreorderCardItem {
  id: string;
  title?: string;
  name?: string;
  deposit_minor?: number;
  currency?: string;
  status?: string;
}

export function PreorderSection({
  title = "Preorder Products",
  items,
}: {
  title?: string;
  items: PreorderCardItem[];
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-sky-600" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <p className="text-xs text-muted-foreground">Reserve upcoming launches with partial prepayment.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/preorders" className="inline-flex items-center gap-1">Explore Preorders <ArrowRight size={14} /></Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">Preorder campaigns will appear here once published.</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <CardTitle className="line-clamp-2 text-sm">{item.title ?? item.name ?? "Preorder Item"}</CardTitle>
                <CardDescription><Badge variant="secondary">{item.status ?? "open"}</Badge></CardDescription>
              </CardHeader>
              <CardContent className="text-sm font-bold text-sky-600">
                {item.deposit_minor ? `Deposit: ${(item.deposit_minor / 100).toFixed(2)} ${item.currency ?? "BDT"}` : "Reserve Now"}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
