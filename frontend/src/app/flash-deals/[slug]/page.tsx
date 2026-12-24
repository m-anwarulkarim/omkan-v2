"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FlashDealDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="capitalize">{(slug ?? "").replaceAll("-", " ")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <p>Flash deal campaign products and discounted offers are active for this campaign.</p>
            <Button asChild><Link href="/products">Browse Deal Products</Link></Button>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
