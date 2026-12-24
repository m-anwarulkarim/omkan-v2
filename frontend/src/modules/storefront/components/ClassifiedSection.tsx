"use client";

import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ClassifiedCardItem {
  id: string;
  title?: string;
  price_minor?: number;
  currency?: string;
}

export function ClassifiedSection({ items }: { items: ClassifiedCardItem[] }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-rose-500" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">Classified Products</h2>
            <p className="text-xs text-muted-foreground">Local buyer-to-buyer listings and pre-owned deals.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/classified" className="inline-flex items-center gap-1">View Classifieds <ArrowRight size={14} /></Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-xs text-muted-foreground">No classified listings published yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <CardTitle className="line-clamp-2 text-sm">{item.title ?? "Classified Item"}</CardTitle>
                <CardDescription className="text-xs">Marketplace Ad</CardDescription>
              </CardHeader>
              <CardContent className="text-sm font-bold text-rose-600">
                {item.price_minor ? `${(item.price_minor / 100).toFixed(2)} ${item.currency ?? "BDT"}` : "Contact Seller"}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
