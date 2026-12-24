"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Globe, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "@/lib/api";
import type { NavItem } from "@/modules/navigation/panels";

interface RoleSidebarShellProps {
  roleLabel: string;
  title: string;
  eyebrow: string;
  navItems: NavItem[];
  children: ReactNode;
}

function itemMatches(item: NavItem, query: string): boolean {
  if (!query) return true;
  if (item.title.toLowerCase().includes(query)) return true;
  return item.children?.some((c) => itemMatches(c, query)) ?? false;
}

function hasActiveDescendant(item: NavItem, fullPath: string, pathname: string): boolean {
  if (item.href) {
    if (fullPath === item.href) return true;
    if (!item.href.includes("?") && pathname === item.href) return true;
  }
  return item.children?.some((c) => hasActiveDescendant(c, fullPath, pathname)) ?? false;
}

function NavBranch({
  item,
  depth,
  fullPath,
  pathname,
  filter,
}: {
  item: NavItem;
  depth: number;
  fullPath: string;
  pathname: string;
  filter: string;
}) {
  const activeHere = item.href ? fullPath === item.href : false;
  const activeBranch = hasActiveDescendant(item, fullPath, pathname);
  const [open, setOpen] = useState(activeBranch);
  const Icon = item.icon;

  if (!itemMatches(item, filter)) return null;

  if (item.children && item.children.length > 0) {
    const isExpanded = filter.length > 0 || open;
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
            activeBranch
              ? "bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
          }`}
          style={{ paddingLeft: `${10 + depth * 12}px` }}
        >
          <span className="flex items-center gap-2">
            {Icon && <Icon size={14} />}
            <span>{item.title}</span>
          </span>
          {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        </button>
        {isExpanded && (
          <div className="mt-0.5 space-y-0.5">
            {item.children.map((child) => (
              <NavBranch key={child.title + (child.href ?? "")} item={child} depth={depth + 1} fullPath={fullPath} pathname={pathname} filter={filter} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href ?? "#"}
      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
        activeHere
          ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
      }`}
      style={{ paddingLeft: `${10 + depth * 12}px` }}
    >
      {Icon ? <Icon size={14} /> : <span className="h-1.5 w-1.5 rounded-full bg-current opacity-50" />}
      <span>{item.title}</span>
    </Link>
  );
}

function SidebarContent({
  roleLabel,
  navItems,
  fullPath,
  pathname,
  onLogout,
}: {
  roleLabel: string;
  navItems: NavItem[];
  fullPath: string;
  pathname: string;
  onLogout: () => void;
}) {
  const [filter, setFilter] = useState("");
  const normalized = filter.trim().toLowerCase();

  return (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-950">
      <div className="flex-1 overflow-y-auto p-3.5">
        <Link href="/" className="flex items-center gap-2 px-1 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          <span>OMKAN</span>
          <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
            {roleLabel}
          </span>
        </Link>
        {navItems.length > 5 && (
          <Input
            type="search"
            placeholder="Search in menu..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mt-3 h-8 text-xs"
          />
        )}
        <Separator className="my-3" />
        <nav className="space-y-1">
          {navItems.map((item) => (
            <div key={item.title + (item.href ?? "")}>
              {item.section && !normalized && (
                <p className="mt-3 mb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {item.section}
                </p>
              )}
              <NavBranch item={item} depth={0} fullPath={fullPath} pathname={pathname} filter={normalized} />
            </div>
          ))}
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

function RoleSidebarInner({ roleLabel, title, eyebrow, navItems, children }: RoleSidebarShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const fullPath = qs ? `${pathname}?${qs}` : pathname;
  const router = useRouter();

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900/40">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 md:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">
          <SidebarContent roleLabel={roleLabel} navItems={navItems} fullPath={fullPath} pathname={pathname} onLogout={handleLogout} />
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
              <SidebarContent roleLabel={roleLabel} navItems={navItems} fullPath={fullPath} pathname={pathname} onLogout={handleLogout} />
            </SheetContent>
          </Sheet>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export function RoleSidebarShell(props: RoleSidebarShellProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 p-6 text-sm text-slate-500">Loading workspace...</div>}>
      <RoleSidebarInner {...props} />
    </Suspense>
  );
}
