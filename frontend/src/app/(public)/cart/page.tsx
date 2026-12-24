"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import {
  getGuestCart,
  removeFromGuestCart,
  updateGuestCartQty,
  type GuestCartItem,
} from "@/lib/guestCart";

export default function CartPage() {
  const [items, setItems] = useState<GuestCartItem[]>([]);
  const [isAccountCart, setIsAccountCart] = useState(false);

  function loadCart() {
    const guestItems = getGuestCart();
    apiFetch<{ items: GuestCartItem[] }>("/account/cart")
      .then((res) => {
        const srv = res.data?.items ?? [];
        if (srv.length > 0) {
          setItems(srv);
          setIsAccountCart(true);
        } else {
          setItems(guestItems);
          setIsAccountCart(false);
        }
      })
      .catch(() => {
        setItems(guestItems);
        setIsAccountCart(false);
      });
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function removeItem(variantId: string) {
    if (isAccountCart) {
      await apiFetch(`/account/cart/items/${variantId}`, { method: "DELETE" }).catch(() => {});
      loadCart();
    } else {
      setItems(removeFromGuestCart(variantId));
    }
  }

  function changeQty(variantId: string, nextQty: number) {
    if (!isAccountCart) {
      setItems(updateGuestCartQty(variantId, nextQty));
    }
  }

  const subtotal = items.reduce((sum, it) => sum + it.price_minor * it.quantity, 0);
  const currency = items[0]?.currency ?? "BDT";

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-4xl space-y-6 px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Shopping Cart</h1>

        {items.length === 0 ? (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">Your cart is empty.</p>
              <Button asChild><Link href="/products">Browse Products</Link></Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((it) => (
              <Card key={it.variant_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-semibold">{it.product_name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {it.sku}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {!isAccountCart && (
                      <div className="flex items-center rounded-md border">
                        <Button type="button" size="sm" variant="ghost" onClick={() => changeQty(it.variant_id, it.quantity - 1)}>-</Button>
                        <span className="px-2 text-xs font-semibold">{it.quantity}</span>
                        <Button type="button" size="sm" variant="ghost" onClick={() => changeQty(it.variant_id, it.quantity + 1)}>+</Button>
                      </div>
                    )}
                    <span className="w-28 text-right font-semibold">
                      {((it.price_minor * it.quantity) / 100).toFixed(2)} {it.currency}
                    </span>
                    <Button type="button" size="sm" variant="ghost" className="text-rose-600" onClick={() => removeItem(it.variant_id)}>
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Subtotal</CardTitle>
                <span className="text-xl font-bold text-emerald-600">
                  {(subtotal / 100).toFixed(2)} {currency}
                </span>
              </CardHeader>
              <CardContent className="flex justify-end gap-2">
                <Button variant="outline" asChild><Link href="/products">Continue Shopping</Link></Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
                  <Link href="/checkout">Proceed to Checkout →</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
