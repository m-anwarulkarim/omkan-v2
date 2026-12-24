import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

export function CategoryGridSection({ categories }: { categories: CategoryItem[] }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Categories</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {categories.length === 0 ? (
          <p className="col-span-full text-xs text-slate-500">Categories will appear here once catalog data is loaded.</p>
        ) : (
          categories.slice(0, 12).map((cat) => (
            <Link key={cat.id} href={`/search?q=${encodeURIComponent(cat.name)}`}>
              <Card className="transition hover:border-emerald-500">
                <CardContent className="p-3 text-center text-sm font-medium">{cat.name}</CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
