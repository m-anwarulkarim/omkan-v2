import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { setupSections } from "@/modules/setup/sections";

export function SetupGrid() {
  return <div className="tile-grid">{setupSections.map(({ slug, title, description, icon: Icon, tone }) =>
    <Link key={slug} href={`/admin/setup/${slug}`} className="tile-link"><Card className={`tile tone-${tone}`}>
      <div className="tile-top"><span className="icon-box"><Icon size={23} /></span><ArrowUpRight size={18} /></div>
      <h2>{title}</h2><p>{description}</p>
    </Card></Link>)}</div>;
}
