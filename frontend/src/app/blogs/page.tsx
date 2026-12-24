import Link from "next/link";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BlogsPage() {
  return (
    <>
      <StoreHeader />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold">OMKAN Blog & Guides</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Link href="/blogs/global-shopping-guide">
            <Card className="transition hover:border-emerald-500">
              <CardHeader><CardTitle className="text-base">How Global Sourcing Works</CardTitle></CardHeader>
              <CardContent className="text-xs text-slate-500">Read guide →</CardContent>
            </Card>
          </Link>
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
