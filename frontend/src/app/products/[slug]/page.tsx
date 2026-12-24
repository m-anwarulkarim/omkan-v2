"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface Variant {
  id: string;
  sku: string;
  price_minor: number;
  currency: string;
  available: number;
}

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description?: string;
  variants: Variant[];
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    apiFetch<ProductDetail>(`/catalog/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        setProduct(res.data);
        if (res.data.variants?.length) setSelectedVariant(res.data.variants[0].id);
      })
      .catch(() => setProduct(null));
  }, [slug]);

  async function addToCart() {
    if (!selectedVariant) return;
    setStatusMsg(null);
    try {
      await apiFetch("/account/cart/items", {
        method: "PUT",
        body: JSON.stringify({ variant_id: selectedVariant, quantity: qty }),
      });
      setStatusMsg("Added to cart.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Could not add to cart (sign in required).");
    }
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-8">
        {!product ? (
          <p className="text-sm text-slate-500">Loading product...</p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{product.name}</h1>
            {product.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{product.description}</p>}

            <div className="mt-6 space-y-3">
              <p className="text-xs font-semibold uppercase text-slate-500">Variants</p>
              <div className="flex flex-wrap gap-2">
                {(product.variants ?? []).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      selectedVariant === v.id ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {v.sku} · {(v.price_minor / 100).toFixed(2)} {v.currency} ({v.available} left)
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={100}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={addToCart}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add to Cart
              </button>
            </div>
            {statusMsg && <p className="mt-3 text-xs font-medium text-emerald-600">{statusMsg}</p>}
          </div>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
