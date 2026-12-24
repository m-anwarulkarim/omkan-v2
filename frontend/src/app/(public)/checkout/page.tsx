"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { clearGuestCart, getGuestCart, type GuestCartItem } from "@/lib/guestCart";

export default function CheckoutPage() {
  const router = useRouter();
  const [guestEnabled, setGuestEnabled] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [items, setItems] = useState<GuestCartItem[]>([]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setItems(getGuestCart());
    fetch("/api/v1/public/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.guest_checkout_enabled === "boolean") {
          setGuestEnabled(d.guest_checkout_enabled);
        }
      })
      .catch(() => {});
    apiFetch<{ name?: string; phone?: string; email?: string }>("/me/profile")
      .then((r) => {
        if (r.data) {
          setLoggedIn(true);
          if (r.data.name) setName(r.data.name);
          if (r.data.phone) setPhone(r.data.phone);
          if (r.data.email) setEmail(r.data.email);
        }
      })
      .catch(() => setLoggedIn(false));
  }, []);

  const subtotal = items.reduce((sum, it) => sum + it.price_minor * it.quantity, 0);
  const currency = items[0]?.currency ?? "BDT";

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{
        order_number: string;
        total_minor: number;
        currency: string;
      }>("/checkout/guest-order", {
        method: "POST",
        body: JSON.stringify({
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_email: email.trim(),
          city: city.trim(),
          shipping_address: address.trim(),
          note: note.trim(),
          payment_method: "cod",
          items: items.map((it) => ({ variant_id: it.variant_id, quantity: it.quantity })),
        }),
      });
      clearGuestCart();
      router.push(
        `/order-confirmed?order=${encodeURIComponent(res.data.order_number)}&total=${encodeURIComponent(
          String(res.data.total_minor)
        )}&currency=${encodeURIComponent(res.data.currency)}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
          <p className="text-sm text-muted-foreground">
            {guestEnabled ? "Guest checkout is enabled — no login required." : "Login is required to place an order."}
          </p>
        </div>

        {!guestEnabled && !loggedIn ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sign In Required</CardTitle>
              <CardDescription>The store admin currently requires customers to sign in before placing an order.</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button asChild><Link href="/login">Login</Link></Button>
              <Button variant="outline" asChild><Link href="/register">Create Account</Link></Button>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">Your cart is empty. Add a product before checking out.</p>
              <Button asChild><Link href="/products">Shop Products</Link></Button>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Shipping Details</CardTitle>
                <CardDescription>Fill in your delivery information to confirm Cash on Delivery.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {errorMsg && (
                  <Alert variant="destructive">
                    <AlertDescription>{errorMsg}</AlertDescription>
                  </Alert>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="co-name">Full Name *</Label>
                    <Input id="co-name" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="co-phone">Phone Number *</Label>
                    <Input id="co-phone" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="co-email">Email (Optional)</Label>
                    <Input id="co-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="co-city">City / District</Label>
                    <Input id="co-city" placeholder="Dhaka" value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="co-address">Full Delivery Address *</Label>
                  <Textarea id="co-address" rows={3} placeholder="House, Road, Area..." value={address} onChange={(e) => setAddress(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="co-note">Order Note (Optional)</Label>
                  <Input id="co-note" placeholder="Any delivery instructions..." value={note} onChange={(e) => setNote(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="text-base">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {items.map((it) => (
                  <div key={it.variant_id} className="flex justify-between gap-2 text-xs">
                    <span className="line-clamp-1">{it.product_name} × {it.quantity}</span>
                    <span className="font-medium">{((it.price_minor * it.quantity) / 100).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-emerald-600">{(subtotal / 100).toFixed(2)} {currency}</span>
                </div>
                <div className="rounded-md bg-muted px-3 py-2 text-xs">
                  Payment Method: <strong>Cash on Delivery (COD)</strong>
                </div>
                <Button type="submit" disabled={submitting} className="w-full bg-emerald-600 hover:bg-emerald-700">
                  {submitting ? "Placing Order..." : "Confirm & Place Order"}
                </Button>
              </CardContent>
            </Card>
          </form>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
