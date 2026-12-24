"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GitCompareArrows, Heart, ImageIcon, ShoppingCart, Star } from "lucide-react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { addToGuestCart } from "@/lib/guestCart";
import { ProductCard, type ProductCardData } from "@/modules/storefront/components/ProductCard";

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
  const [related, setRelated] = useState<ProductCardData[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reviews, setReviews] = useState<{ id: string; rating: number; comment?: string }[]>([]);
  const [queries, setQueries] = useState<{ id: string; question: string; answer?: string }[]>([]);
  const [question, setQuestion] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (!slug) return;
    apiFetch<ProductDetail>(`/catalog/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        setProduct(res.data);
        if (res.data.variants?.length) setSelectedVariant(res.data.variants[0].id);
        apiFetch<{ id: string; rating: number; comment?: string }[]>(`/catalog/products/${res.data.id}/reviews`)
          .then((r) => setReviews(r.data ?? []))
          .catch(() => {});
        apiFetch<{ id: string; question: string; answer?: string }[]>(`/catalog/products/${res.data.id}/queries`)
          .then((q) => setQueries(q.data ?? []))
          .catch(() => {});
      })
      .catch(() => setProduct(null));
    apiFetch<ProductCardData[]>("/catalog/products")
      .then((r) => setRelated((r.data ?? []).filter((p) => p.slug !== slug).slice(0, 4)))
      .catch(() => {});
  }, [slug]);

  const activeVariant = product?.variants?.find((v) => v.id === selectedVariant);

  async function addToCart() {
    if (!selectedVariant || !product) return;
    setStatusMsg(null);
    const chosen = product.variants.find((v) => v.id === selectedVariant);
    if (chosen) {
      addToGuestCart({
        variant_id: chosen.id,
        product_id: product.id,
        product_name: product.name,
        slug: product.slug,
        sku: chosen.sku,
        price_minor: chosen.price_minor,
        currency: chosen.currency,
        quantity: qty,
      });
    }
    try {
      await apiFetch("/account/cart/items", {
        method: "PUT",
        body: JSON.stringify({ variant_id: selectedVariant, quantity: qty }),
      });
      setStatusMsg("Added to cart! Go to Cart or Checkout.");
    } catch {
      setStatusMsg("Added to cart! Proceed to Checkout to order.");
    }
  }

  async function toggleWishlist() {
    if (!product) return;
    try {
      if (wishlisted) {
        await apiFetch(`/account/wishlist/${product.id}`, { method: "DELETE" });
        setWishlisted(false);
        setStatusMsg("Removed from wishlist.");
      } else {
        await apiFetch("/account/wishlist", {
          method: "POST",
          body: JSON.stringify({ product_id: product.id }),
        });
        setWishlisted(true);
        setStatusMsg("Added to wishlist.");
      }
    } catch {
      setStatusMsg("Please sign in to manage your wishlist.");
    }
  }

  async function submitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !question.trim()) return;
    await apiFetch("/account/queries", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id, question: question.trim() }),
    }).catch(() => {});
    setQuestion("");
    setStatusMsg("Question submitted.");
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !reviewComment.trim()) return;
    await apiFetch("/account/reviews", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id, rating: 5, comment: reviewComment.trim() }),
    }).catch(() => {});
    setReviewComment("");
    setStatusMsg("Review submitted.");
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl space-y-8 px-4 py-8">
        {!product ? (
          <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">Loading product...</CardContent></Card>
        ) : (
          <>
            {statusMsg && <Alert><AlertDescription>{statusMsg}</AlertDescription></Alert>}

            <Card>
              <CardContent className="grid gap-8 p-6 lg:grid-cols-2">
                {/* Image Gallery */}
                <div className="space-y-3">
                  <div className="flex aspect-square items-center justify-center rounded-xl border bg-muted text-muted-foreground/40">
                    <ImageIcon className="h-20 w-20" />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex aspect-square items-center justify-center rounded-lg border bg-muted/60 text-muted-foreground/30">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Product Info */}
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">In Stock</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        <span className="text-muted-foreground">({reviews.length} reviews)</span>
                      </span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
                    {activeVariant && (
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                        {(activeVariant.price_minor / 100).toFixed(2)} {activeVariant.currency}
                      </p>
                    )}
                  </div>

                  {product.description && (
                    <p className="text-sm text-muted-foreground">{product.description}</p>
                  )}

                  {(product.variants ?? []).length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Select Variant</p>
                      <div className="flex flex-wrap gap-2">
                        {product.variants.map((v) => (
                          <Button
                            key={v.id}
                            type="button"
                            variant={selectedVariant === v.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedVariant(v.id)}
                          >
                            {v.sku} · {(v.price_minor / 100).toFixed(2)} {v.currency} ({v.available} left)
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <Input
                      type="number"
                      min={1}
                      max={activeVariant?.available ?? 99}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-24"
                    />
                    <Button onClick={addToCart} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
                      <ShoppingCart className="h-4 w-4" /> Add to Cart
                    </Button>
                    <Button type="button" variant="outline" size="icon" onClick={toggleWishlist} aria-label="Wishlist">
                      <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                    </Button>
                    <Button type="button" variant="outline" size="icon" asChild aria-label="Compare">
                      <Link href="/compare"><GitCompareArrows className="h-4 w-4" /></Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews & Q&A Tabs */}
            <Tabs defaultValue="reviews">
              <TabsList>
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
                <TabsTrigger value="queries">Product Queries ({queries.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="reviews" className="mt-4 space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Write a Review</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={submitReview} className="space-y-3">
                      <Textarea
                        placeholder="Share your experience with this product..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                      />
                      <Button type="submit" size="sm">Submit Review</Button>
                    </form>
                  </CardContent>
                </Card>
                {reviews.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No reviews yet.</p>
                ) : (
                  reviews.map((r) => (
                    <Card key={r.id}>
                      <CardContent className="p-4 text-sm">
                        <div className="font-semibold text-amber-500">{"★".repeat(r.rating)}</div>
                        <p className="mt-1 text-muted-foreground">{r.comment}</p>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="queries" className="mt-4 space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Ask a Question</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={submitQuestion} className="flex gap-2">
                      <Input
                        placeholder="Ask the seller about size, warranty, delivery..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                      />
                      <Button type="submit" size="sm">Ask</Button>
                    </form>
                  </CardContent>
                </Card>
                {queries.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No questions yet.</p>
                ) : (
                  queries.map((q) => (
                    <Card key={q.id}>
                      <CardContent className="p-4 text-sm">
                        <p className="font-semibold">Q: {q.question}</p>
                        {q.answer && <p className="mt-1 text-muted-foreground">A: {q.answer}</p>}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>

            {/* Related Products */}
            {related.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold tracking-tight">Related Products</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
