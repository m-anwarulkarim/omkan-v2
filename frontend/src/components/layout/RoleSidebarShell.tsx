"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  LogOut,
  Menu,
  Search,
  Store,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
  const isTop = depth === 0;

  if (!itemMatches(item, filter)) return null;

  if (item.children && item.children.length > 0) {
    const isExpanded = filter.length > 0 || open;
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`group flex w-full items-center justify-between transition-all ${
            isTop ? "rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold" : "rounded-xl px-3 py-2 text-[13px] font-medium"
          } ${
            activeBranch
              ? "bg-indigo-50 text-[#5845eb] dark:bg-indigo-950/60 dark:text-indigo-300"
              : "text-slate-800 hover:bg-slate-100/80 hover:text-black dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-white"
          }`}
          style={{ paddingLeft: `${isTop ? 14 : 12 + depth * 12}px` }}
        >
          <span className="flex min-w-0 items-center gap-3">
            {Icon ? (
              <Icon
                size={isTop ? 20 : 16}
                className={`shrink-0 ${
                  activeBranch
                    ? "text-[#5845eb] dark:text-indigo-300"
                    : "text-slate-700 group-hover:text-black dark:text-slate-300 dark:group-hover:text-white"
                }`}
              />
            ) : (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  activeBranch ? "bg-[#5845eb]" : "bg-slate-400"
                }`}
              />
            )}
            <span className="truncate">{item.title}</span>
          </span>
          {isExpanded ? (
            <ChevronDown size={15} className="shrink-0 opacity-70" />
          ) : (
            <ChevronRight size={15} className="shrink-0 opacity-70" />
          )}
        </button>
        {isExpanded && (
          <div className="mt-1 space-y-0.5">
            {item.children.map((child) => (
              <NavBranch
                key={child.title + (child.href ?? "")}
                item={child}
                depth={depth + 1}
                fullPath={fullPath}
                pathname={pathname}
                filter={filter}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href ?? "#"}
      className={`group flex items-center gap-3 transition-all ${
        isTop ? "rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold" : "rounded-xl px-3 py-2 text-[13px] font-medium"
      } ${
        activeHere
          ? "bg-[#5845eb] text-white shadow-[0_10px_22px_-4px_rgba(88,69,235,0.38)]"
          : "text-slate-800 hover:bg-slate-100/80 hover:text-black dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-white"
      }`}
      style={{ paddingLeft: `${isTop ? 14 : 12 + depth * 12}px` }}
    >
      {Icon ? (
        <Icon
          size={isTop ? 20 : 16}
          className={`shrink-0 ${
            activeHere
              ? "text-white"
              : "text-slate-700 group-hover:text-black dark:text-slate-300 dark:group-hover:text-white"
          }`}
        />
      ) : (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
            activeHere ? "bg-white" : "bg-slate-400 group-hover:bg-[#5845eb]"
          }`}
        />
      )}
      <span className="truncate">{item.title}</span>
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
      {/* Brand Header (Kazi Call Center Style) */}
      <div className="shrink-0 border-b border-slate-100 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-950">
        <Link href="/" className="group flex min-w-0 items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-2xl bg-gradient-to-tr from-[#5845eb] via-[#7c3aed] to-[#9333ea] p-[1.5px] shadow-md shadow-indigo-600/20 transition-transform group-hover:scale-105">
            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-white dark:bg-slate-950">
              <Store className="h-5 w-5 text-[#5845eb]" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-lg font-black tracking-wide text-slate-900 dark:text-white">
                OMKAN
              </span>
              <span className="shrink-0 rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                {roleLabel}
              </span>
            </div>
            <span className="truncate font-mono text-[11px] text-slate-400">
              omkan.kaziai.tech
            </span>
          </div>
        </Link>

        {navItems.length > 5 && (
          <div className="group relative mt-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#5845eb]" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search menu..."
              className="w-full rounded-2xl border border-slate-200/90 bg-slate-50 py-2 pl-10 pr-8 text-xs text-slate-800 placeholder-slate-400 shadow-2xs transition-all hover:bg-slate-100/80 focus:border-[#5845eb] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {filter && (
              <button
                type="button"
                onClick={() => setFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scrollable Menu List */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <nav className="space-y-1">
          {navItems.map((item) => (
            <div key={item.title + (item.href ?? "")}>
              {item.section && !normalized && (
                <p className="mb-1.5 mt-4 px-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {item.section}
                </p>
              )}
              <NavBranch
                item={item}
                depth={0}
                fullPath={fullPath}
                pathname={pathname}
                filter={normalized}
              />
            </div>
          ))}
        </nav>
      </div>

      {/* Sticky Footer: Website & Logout (Exact Kazi Call Center Pill Style) */}
      <div className="sticky bottom-0 shrink-0 border-t border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 shadow-2xs transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            title="Open Public Website"
          >
            <Eye className="h-4 w-4 text-slate-800 transition-transform group-hover:scale-105 dark:text-slate-100" />
            <span>Website</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-100/60 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-600 transition-all hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950"
            title="Logout"
          >
            <LogOut className="h-4 w-4 text-rose-600 transition-transform group-hover:scale-105 dark:text-rose-400" />
            <span>Logout</span>
          </button>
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
    <div className="flex min-h-screen bg-[#f8fafc] dark:bg-slate-900/40">
      <aside className="hidden w-72 shrink-0 border-r border-slate-100 bg-white md:block dark:border-slate-800 dark:bg-slate-950">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            roleLabel={roleLabel}
            navItems={navItems}
            fullPath={fullPath}
            pathname={pathname}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur md:px-8 dark:border-slate-800 dark:bg-slate-950/95">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5845eb] dark:text-indigo-400">
              {eyebrow}
            </p>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h1>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu size={18} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SidebarContent
                roleLabel={roleLabel}
                navItems={navItems}
                fullPath={fullPath}
                pathname={pathname}
                onLogout={handleLogout}
              />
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
    <Suspense
      fallback={<div className="min-h-screen bg-[#f8fafc] p-6 text-sm text-slate-500">Loading workspace...</div>}
    >
      <RoleSidebarInner {...props} />
    </Suspense>
  );
}
