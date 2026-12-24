"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

interface WishlistItem {
  product_id: string;
  name: string;
  slug: string;
}

export default function CustomerWishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);

  function load() {
    apiFetch<WishlistItem[]>("/account/wishlist").then((r) => setItems(r.data ?? [])).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(productId: string) {
    await apiFetch(`/account/wishlist/${productId}`, { method: "DELETE" }).catch(() => {});
    load();
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="My Wishlist" eyebrow="Customer Portal" navItems={customerLinks}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Your wishlist is empty.</p>
        ) : (
          items.map((it) => (
            <Card key={it.product_id}>
              <CardContent className="flex items-center justify-between p-4">
                <Link href={`/products/${it.slug}`} className="font-semibold hover:underline">{it.name}</Link>
                <Button size="sm" variant="ghost" onClick={() => remove(it.product_id)}>Remove</Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </RoleSidebarShell>
  );
}
