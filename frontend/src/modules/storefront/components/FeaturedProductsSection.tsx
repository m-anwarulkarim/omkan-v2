import { ProductCard, type ProductCardData } from "./ProductCard";

export type ProductCardItem = ProductCardData;

export function FeaturedProductsSection({ products }: { products: ProductCardItem[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">Featured Products</h2>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.length === 0 ? (
          <p className="col-span-full text-xs text-muted-foreground">Products will appear here once published in catalog.</p>
        ) : (
          products.slice(0, 8).map((prod) => <ProductCard key={prod.id} product={prod} />)
        )}
      </div>
    </section>
  );
}
