"use client";

import { useParams } from "next/navigation";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const policyTitles: Record<string, string> = {
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
  return: "Return & Refund Policy",
  seller: "Seller Policy",
  support: "Support Policy",
};

export default function PolicyPage() {
  const { type } = useParams<{ type: string }>();
  const title = policyTitles[type ?? "terms"] ?? "Platform Policy";

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-8">
        <Card>
          <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Official OMKAN v2 {title.toLowerCase()} terms and guidelines.
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
