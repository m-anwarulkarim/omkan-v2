"use client";

import { useParams } from "next/navigation";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="capitalize">{(slug ?? "").replaceAll("-", " ")}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Article content managed from the Admin CMS Blog module.
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
