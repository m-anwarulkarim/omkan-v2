import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PanelShell } from "@/components/panel-shell";
import { Card } from "@/components/ui/card";
import { setupSections } from "@/modules/setup/sections";

const notes: Record<string, string[]> = {
  database: ["PostgreSQL runs in a private container network.", "Versioned SQL migrations run before the API starts.", "A backup and restore drill is required before production launch."],
  cache: ["Redis runs in the private network with authentication.", "Queue workers and cache policy will be added with business modules.", "Rate limits belong at both the edge and application layers."],
  storage: ["Media keys are recorded in the database.", "Configure S3-compatible object storage before accepting uploads.", "Uploads, access policy and retention require a later implementation."],
  cdn: ["Public assets can use a separate HTTPS asset domain.", "Point the CDN to object storage and set cache policy at the edge.", "A CDN does not replace capacity planning for dynamic pages."],
  security: ["Keep signing secrets and database passwords outside source control.", "User accounts, JWT issuing, refresh, roles and permissions will be built with the identity module.", "Audit and idempotency tables are present for future workflows."],
  integrations: ["External providers will live in isolated adapter modules.", "Each provider needs credentials, retries, idempotency and observability.", "Courier and payment flows remain documented work, not active integrations."],
};

export function generateStaticParams() { return setupSections.map(({ slug }) => ({ section: slug })); }

export default async function SetupDetail({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const item = setupSections.find(({ slug }) => slug === section);
  if (!item) notFound();
  const Icon = item.icon;
  return <PanelShell eyebrow="ADMIN / SETUP" title={item.title}><Link className="back-link" href="/admin/setup"><ArrowLeft size={16}/> All setup sections</Link>
    <Card className={`detail-card tone-${item.tone}`}><span className="icon-box"><Icon size={26}/></span><h2>{item.description}</h2><p>This page defines the current foundation and the next implementation boundary.</p></Card>
    <section className="detail-section"><h2>Current setup</h2><div className="note-list">{notes[section].map((note, index) => <div className="note" key={note}><span>{String(index + 1).padStart(2,"0")}</span><p>{note}</p></div>)}</div></section>
    <Link className="doc-link" href="/admin/modules">Review module roadmap <ArrowUpRight size={16}/></Link>
  </PanelShell>;
}
