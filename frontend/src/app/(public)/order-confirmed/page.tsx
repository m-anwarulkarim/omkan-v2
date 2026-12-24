"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function OrderConfirmedInner() {
  const params = useSearchParams();
  const orderNumber = params.get("order") ?? "";
  const totalMinor = Number(params.get("total") ?? "0");
  const currency = params.get("currency") ?? "BDT";

  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <main className="mx-auto max-w-lg px-4 py-16">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
              <CheckCircle2 size={28} />
            </div>
            <CardTitle className="text-2xl">Thank You! Order Confirmed</CardTitle>
            <CardDescription>
              Your order has been received and is now pending confirmation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {orderNumber && (
              <div className="rounded-lg border bg-muted/50 p-4 text-sm space-y-1">
                <p className="text-xs text-muted-foreground">Order Number</p>
                <p className="font-mono text-base font-bold">{orderNumber}</p>
                {totalMinor > 0 && (
                  <p className="text-sm font-semibold text-emerald-600">
                    Total: {(totalMinor / 100).toFixed(2)} {currency} (Cash on Delivery)
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              {orderNumber && (
                <Button asChild>
                  <Link href={`/orders/track/${encodeURIComponent(orderNumber)}`}>Track Order</Link>
                </Button>
              )}
              <Button variant="outline" asChild><Link href="/products">Continue Shopping</Link></Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </div>
  );
}

export default function OrderConfirmedPage() {
  return (
    <Suspense fallback={null}>
      <OrderConfirmedInner />
    </Suspense>
  );
}
