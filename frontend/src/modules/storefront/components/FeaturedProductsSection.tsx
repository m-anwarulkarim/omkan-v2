import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface ProductCardItem {
  id: string;
  name: string;
  slug: string;
  price_minor?: number;
  currency?: string;
}

export function FeaturedProductsSection({ products }: { products: ProductCardItem[] }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Featured Products</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {products.length === 0 ? (
          <p className="col-span-full text-xs text-slate-500">Products will appear here once published in catalog.</p>
        ) : (
          products.slice(0, 8).map((prod) => (
            <Link key={prod.id} href={`/products/${prod.slug}`}>
              <Card className="h-full transition hover:border-emerald-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{prod.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs font-medium text-emerald-600">View details →</CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
