"use client";

import { useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ComparePage() {
  const [items, setItems] = useState<{ id: string; name: string; price: string }[]>([]);

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Compare Products</h1>
          {items.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setItems([])}>
              Reset All
            </Button>
          )}
        </div>
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-sm">Side-by-Side Comparison</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-500">
            {items.length === 0 ? "No products selected for comparison yet." : `${items.length} products compared.`}
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
