"use client";

import Link from "next/link";
import { Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CouponsSection() {
  return (
    <section>
      <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/30">
        <CardContent className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Ticket size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Coupons &amp; Vouchers</h2>
              <p className="text-xs text-muted-foreground">Collect active promo codes and save instantly at checkout.</p>
            </div>
          </div>
          <Button asChild size="sm">
            <Link href="/coupons">Collect Coupons</Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
