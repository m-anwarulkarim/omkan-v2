"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

export function StoreFooter() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/marketing/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setMsg("Subscribed!");
      setEmail("");
    } catch {
      setMsg("Subscription failed.");
    }
  }

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 py-10 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-white">OMKAN v2</p>
          <p className="mt-2 text-xs">Modular Go + Next.js Commerce Platform.</p>
          <form onSubmit={subscribe} className="mt-4 flex gap-1.5">
            <Input
              type="email"
              required
              placeholder="Newsletter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-8 text-xs"
            />
            <Button type="submit" size="sm" className="h-8 text-xs">Join</Button>
          </form>
          {msg && <p className="mt-1 text-[11px] text-emerald-600">{msg}</p>}
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Discovery</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/categories" className="hover:underline">All Categories</Link></li>
            <li><Link href="/brands" className="hover:underline">All Brands</Link></li>
            <li><Link href="/products" className="hover:underline">All Products</Link></li>
            <li><Link href="/best-selling" className="hover:underline">Best Selling</Link></li>
            <li><Link href="/featured-products" className="hover:underline">Featured Products</Link></li>
            <li><Link href="/inhouse" className="hover:underline">In-House Products</Link></li>
            <li><Link href="/flash-deals" className="hover:underline">Flash Deals</Link></li>
            <li><Link href="/todays-deal" className="hover:underline">Today&apos;s Deals</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Marketplace</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/shops" className="hover:underline">Seller Shops</Link></li>
            <li><Link href="/auctions" className="hover:underline">Live Auctions</Link></li>
            <li><Link href="/preorders" className="hover:underline">Pre-Orders</Link></li>
            <li><Link href="/classified" className="hover:underline">Classifieds</Link></li>
            <li><Link href="/coupons" className="hover:underline">Coupons</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Policies & Help</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/policies/terms" className="hover:underline">Terms & Conditions</Link></li>
            <li><Link href="/policies/privacy" className="hover:underline">Privacy Policy</Link></li>
            <li><Link href="/policies/return" className="hover:underline">Return Policy</Link></li>
            <li><Link href="/track-order" className="hover:underline">Track Your Order</Link></li>
            <li><Link href="/customer-packages" className="hover:underline">Customer Packages</Link></li>
            <li><Link href="/blogs" className="hover:underline">Blogs</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Portals</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/account" className="hover:underline">Customer Account</Link></li>
            <li><Link href="/seller" className="hover:underline">Seller Panel</Link></li>
            <li><Link href="/rider" className="hover:underline">Rider Panel</Link></li>
            <li><Link href="/admin" className="hover:underline">Admin Panel</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
