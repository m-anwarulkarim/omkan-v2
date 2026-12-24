import Link from "next/link";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ShopsDirectoryPage() {
  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-bold">Verified Seller Shops</h1>
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">Explore Marketplace Sellers</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>Browse verified merchant storefronts or apply to sell on OMKAN v2.</p>
            <div className="flex gap-2">
              <Button asChild><Link href="/products">Browse Products</Link></Button>
              <Button variant="outline" asChild><Link href="/seller">Seller Portal</Link></Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
