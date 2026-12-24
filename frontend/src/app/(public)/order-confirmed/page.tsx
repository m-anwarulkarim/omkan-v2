import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OrderConfirmedPage() {
  return (
    <div className="min-h-screen bg-background">
      <StoreHeader />
      <main className="mx-auto max-w-lg px-4 py-16">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
              <CheckCircle2 size={28} />
            </div>
            <CardTitle className="text-xl">Order Confirmed!</CardTitle>
            <CardDescription>Thank you for shopping with Omkan. Your order has been received and is being processed.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap justify-center gap-2">
            <Button asChild><Link href="/account/orders">View My Orders</Link></Button>
            <Button variant="outline" asChild><Link href="/products">Continue Shopping</Link></Button>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </div>
  );
}
