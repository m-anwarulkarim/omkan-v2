"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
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

  async function submitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !question.trim()) return;
    await apiFetch("/account/queries", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id, question: question.trim() }),
    }).catch(() => {});
    setQuestion("");
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !reviewComment.trim()) return;
    await apiFetch("/account/reviews", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id, rating: 5, comment: reviewComment.trim() }),
    }).catch(() => {});
    setReviewComment("");
  }

  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-5xl space-y-6 px-4 py-8">
        {!product ? (
          <p className="text-sm text-slate-500">Loading product...</p>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{product.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {product.description && <p className="text-sm text-slate-600 dark:text-slate-300">{product.description}</p>}
                <div className="flex flex-wrap gap-2">
                  {(product.variants ?? []).map((v) => (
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
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-24"
                  />
                  <Button type="button" onClick={addToCart}>Add to Cart</Button>
                </div>
                {statusMsg && <p className="text-xs font-medium text-emerald-600">{statusMsg}</p>}
              </CardContent>
            </Card>

            <Tabs defaultValue="reviews">
              <TabsList>
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
                <TabsTrigger value="qa">Q&amp;A ({queries.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="reviews" className="space-y-3 pt-3">
                <form onSubmit={submitReview} className="flex gap-2">
                  <Input placeholder="Write a product review..." value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} />
                  <Button type="submit" size="sm">Submit</Button>
                </form>
                {reviews.map((r) => (
                  <Card key={r.id}>
                    <CardContent className="p-3 text-xs">
                      <Badge variant="secondary" className="mr-2">{r.rating} ★</Badge>
                      <span>{r.comment}</span>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              <TabsContent value="qa" className="space-y-3 pt-3">
                <form onSubmit={submitQuestion} className="flex gap-2">
                  <Textarea placeholder="Ask a question about this product..." value={question} onChange={(e) => setQuestion(e.target.value)} />
                  <Button type="submit" size="sm">Ask</Button>
                </form>
                {queries.map((q) => (
                  <Card key={q.id}>
                    <CardContent className="space-y-1 p-3 text-xs">
                      <p className="font-semibold">Q: {q.question}</p>
                      {q.answer && <p className="text-slate-600 dark:text-slate-300">A: {q.answer}</p>}
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
      <StoreFooter />
    </>
  );
}
