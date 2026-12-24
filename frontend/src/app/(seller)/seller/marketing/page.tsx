"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sellerLinks } from "@/modules/navigation/panels";

function SellerMarketingInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "coupon";
  const [tab, setTab] = useState(initialTab);
  const [couponCode, setCouponCode] = useState("");
  const [discountVal, setDiscountVal] = useState("");
  const [coupons, setCoupons] = useState<{ code: string; discount: string }[]>([]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Promotion & Offers" eyebrow="Marketing & Promotions" navItems={sellerLinks}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="promotional">Promotional Product</TabsTrigger>
          <TabsTrigger value="category-discount">Category Wise Discount</TabsTrigger>
          <TabsTrigger value="coupon">Coupon</TabsTrigger>
        </TabsList>

        <TabsContent value="promotional" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Promotional Product</CardTitle>
              <CardDescription>Highlight selected products on flash deals and shop banners.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Select products from your catalog to submit for storefront promotion campaigns.</CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="category-discount" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Category Wise Discount</CardTitle>
              <CardDescription>Apply percentage discounts across an entire category in your store.</CardDescription>
            </CardHeader>
            <CardContent className="flex max-w-md gap-2">
              <Input placeholder="Discount % (e.g. 15)" type="number" />
              <Button>Apply Discount</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="coupon" className="mt-4 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Create Seller Coupon</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5"><Label>Code</Label><Input placeholder="SELLER10" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Discount (%)</Label><Input placeholder="10" value={discountVal} onChange={(e) => setDiscountVal(e.target.value)} /></div>
              <div className="flex items-end">
                <Button
                  onClick={() => {
                    if (!couponCode.trim()) return;
                    setCoupons([{ code: couponCode.trim().toUpperCase(), discount: discountVal || "10" }, ...coupons]);
                    setCouponCode("");
                    setDiscountVal("");
                  }}
                >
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
        </TabsContent>
      </Tabs>
    </RoleSidebarShell>
  );
}

export default function SellerMarketingPage() {
  return (
    <Suspense fallback={null}>
      <SellerMarketingInner />
    </Suspense>
  );
}
