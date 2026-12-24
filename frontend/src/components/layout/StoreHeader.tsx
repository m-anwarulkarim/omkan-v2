"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera, Heart, Mic, Search, ShoppingBag, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function StoreHeader() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="bg-slate-900 px-4 py-1.5 text-center text-xs font-medium text-white dark:bg-slate-800">
        OMKAN Global Marketplace · Local + Kazi 3-Tier Smart Search · Fast UK & BD Delivery
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          OMKAN <span className="text-emerald-600">v2</span>
        </Link>

        <form onSubmit={handleSearch} className="relative flex max-w-xl flex-1 items-center gap-1.5">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search local products or global sourcing..."
            className="rounded-full pr-24"
          />
          <div className="absolute right-1.5 flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full"
              title="Voice Search"
              onClick={() => router.push("/search?mode=voice")}
            >
              <Mic size={15} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 rounded-full" title="Image Search">
                  <Camera size={15} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/search?mode=camera">Take Photo (Camera)</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/search?mode=gallery">Upload from Gallery</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button type="submit" size="icon" className="h-7 w-7 rounded-full bg-emerald-600 hover:bg-emerald-700" aria-label="Search">
              <Search size={14} />
            </Button>
          </div>
        </form>

        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/account/wishlist" className="flex items-center gap-1.5">
              <Heart size={16} /> <span className="hidden sm:inline">Wishlist</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/cart" className="flex items-center gap-1.5">
              <ShoppingBag size={16} /> <span className="hidden sm:inline">Cart</span>
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/account" className="flex items-center gap-1.5">
              <UserRound size={15} /> <span>Account</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
