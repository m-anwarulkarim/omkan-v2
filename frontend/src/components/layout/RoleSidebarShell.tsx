"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Globe, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "@/lib/api";

export interface NavItem {
  href: string;
  title: string;
  icon: LucideIcon;
}

interface RoleSidebarShellProps {
  roleLabel: string;
  title: string;
  eyebrow: string;
  navItems: NavItem[];
  children: ReactNode;
}

function SidebarContent({
  roleLabel,
  navItems,
  pathname,
  onLogout,
}: {
  roleLabel: string;
  navItems: NavItem[];
  pathname: string;
  onLogout: () => void;
}) {
  const [filter, setFilter] = useState("");
  const visible = navItems.filter((item) => item.title.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-950">
      <div className="flex-1 overflow-y-auto p-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span>OMKAN</span>
          <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
            {roleLabel}
          </span>
        </Link>
        {navItems.length > 8 && (
          <Input
            type="search"
            placeholder="Search menu..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mt-3 h-8 text-xs"
          />
        )}
        <Separator className="my-3" />
        <nav className="space-y-0.5">
          {visible.map(({ href, title, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && href.split("/").length > 2 && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                }`}
              >
                <Icon size={15} />
                <span>{title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sticky bottom-0 border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/" className="flex items-center gap-1.5">
              <Globe size={14} /> Website
            </Link>
          </Button>
          <Button variant="destructive" size="sm" onClick={onLogout} className="flex items-center gap-1.5">
            <LogOut size={14} /> Logout
          </Button>
        </div>
      </div>
    </div>
  );
}

export function RoleSidebarShell({ roleLabel, title, eyebrow, navItems, children }: RoleSidebarShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900/40">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 md:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">
          <SidebarContent roleLabel={roleLabel} navItems={navItems} pathname={pathname} onLogout={handleLogout} />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-8 dark:border-slate-800 dark:bg-slate-950/95">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">{eyebrow}</p>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h1>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu size={18} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarContent roleLabel={roleLabel} navItems={navItems} pathname={pathname} onLogout={handleLogout} />
            </SheetContent>
          </Sheet>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
