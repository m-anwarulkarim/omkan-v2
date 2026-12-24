"use client";

import { useParams } from "next/navigation";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerShopProfilePage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="capitalize">{(slug ?? "").replaceAll("-", " ")}</CardTitle>
            <Badge>Seller Shop</Badge>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Shop catalog, coupons, and top-selling items for this storefront.
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
