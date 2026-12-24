import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface FlashDealItem {
  id: string;
  slug: string;
  title: string;
  ends_at: string;
}

export function FlashDealsSection({ deals }: { deals: FlashDealItem[] }) {
  if (deals.length === 0) return null;
  return (
    <section>
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Flash Deals</h2>
        <Badge variant="destructive">Live</Badge>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {deals.map((d) => (
          <Card key={d.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{d.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-500">
              Ends: {new Date(d.ends_at).toLocaleDateString()}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
