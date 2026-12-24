import Link from "next/link";
import { ArrowRight, Layers3 } from "lucide-react";
import { panels } from "@/modules/navigation/panels";

export default function Home() {
  return <main className="landing"><header className="landing-header"><strong>OMKAN <span>v2</span></strong><span>Platform foundation</span></header>
    <section className="hero"><div className="hero-symbol"><Layers3 size={28}/></div><p className="eyebrow">COMMERCE PLATFORM</p>
    <h1>One platform.<br/><em>Clear workspaces.</em></h1><p className="hero-copy">The foundation for the next OMKAN experience. Each team gets a focused place to work.</p>
    <div className="workspace-grid">{panels.map(({ href, title, description, icon: Icon }) => <Link key={href} href={href} className="workspace-card"><Icon size={23}/><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={17}/></Link>)}</div></section>
    <footer className="landing-footer">Foundation setup in progress · Business modules follow the documented migration plan</footer>
  </main>;
}
