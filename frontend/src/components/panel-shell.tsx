import Link from "next/link";
import type { ReactNode } from "react";
import { adminLinks } from "@/modules/navigation/panels";

export function PanelShell({ title, eyebrow, children }: { title: string; eyebrow: string; children: ReactNode }) {
  return <div className="panel-layout">
    <aside className="sidebar">
      <Link href="/" className="brand">OMKAN <span>v2</span></Link>
      <p className="sidebar-label">WORKSPACE</p>
      <nav aria-label="Admin navigation">
        {adminLinks.map(({ href, title: label, icon: Icon }) => <Link key={href} href={href} className="sidebar-link"><Icon size={18} />{label}</Link>)}
      </nav>
      <Link href="/" className="sidebar-back">← Back to site</Link>
    </aside>
    <main className="panel-main"><div className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>{children}</main>
  </div>;
}
