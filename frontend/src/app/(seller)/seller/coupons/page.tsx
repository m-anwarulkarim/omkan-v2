"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerCouponsPage() {
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [coupons, setCoupons] = useState<{ code: string; discount: string }[]>([]);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Coupon" eyebrow="Promotion & Offers" navItems={sellerLinks}>
      <div className="space-y-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Create Seller Coupon</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5"><Label>Code</Label><Input placeholder="SELLER10" value={code} onChange={(e) => setCode(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Discount (%)</Label><Input placeholder="10" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
            <div className="flex items-end">
              <Button onClick={() => { if (!code.trim()) return; setCoupons([{ code: code.trim().toUpperCase(), discount: discount || "10" }, ...coupons]); setCode(""); setDiscount(""); }}>
                Add Coupon
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-xs">
            {coupons.length === 0 ? (
              <p className="text-muted-foreground">No seller coupons created yet.</p>
            ) : (
              coupons.map((c, i) => (
                <div key={i} className="flex justify-between border-b py-2 font-medium">
                  <span>{c.code}</span>
                  <span>{c.discount}% OFF</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
