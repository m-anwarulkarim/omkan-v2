import Link from "next/link";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CouponsPage() {
  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold">Coupons & Vouchers</h1>
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">Apply Coupons at Cart</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>Enter your platform or seller promo code directly in the Shopping Cart before checkout.</p>
            <Button asChild><Link href="/cart">Go to Cart</Link></Button>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </>
  );
}
