import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="rounded-3xl bg-gradient-to-r from-slate-900 to-emerald-900 p-8 text-white sm:p-12">
      <Badge variant="secondary" className="bg-white/15 text-white hover:bg-white/20">
        <Zap size={13} className="mr-1" /> OMKAN v2 Live Storefront
      </Badge>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
        Local Commerce + Global Sourcing
      </h1>
      <p className="mt-3 max-w-xl text-sm text-slate-200">
        Shop verified local sellers, flash deals, pre-orders, or discover global products via Kazi 3-tier smart search.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild className="rounded-full bg-emerald-500 text-white hover:bg-emerald-400">
          <Link href="/search?q=all" className="flex items-center gap-2">
            Browse Catalog <ArrowRight size={16} />
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10">
          <Link href="/cart">View Cart</Link>
        </Button>
      </div>
    </section>
  );
}
