import Link from "next/link";
import { ArrowRight, Database, ShieldCheck, Workflow } from "lucide-react";
import { PanelShell } from "@/components/panel-shell";
import { Card } from "@/components/ui/card";

export default function AdminHome() {
  return <PanelShell eyebrow="ADMIN WORKSPACE" title="Platform overview"><p className="intro">The core services and page structure are being prepared for the live feature migration.</p>
    <div className="overview-grid"><Card className="overview-card"><Database/><h2>Infrastructure</h2><p>Database, cache, storage and CDN setup.</p><Link href="/admin/setup">Open setup <ArrowRight size={16}/></Link></Card>
    <Card className="overview-card"><Workflow/><h2>Business modules</h2><p>Feature migration follows the live source inventory.</p><Link href="/admin/modules">View modules <ArrowRight size={16}/></Link></Card>
    <Card className="overview-card"><ShieldCheck/><h2>Access control</h2><p>Role rules and login flows are a separate implementation stage.</p><Link href="/admin/setup/security">Security plan <ArrowRight size={16}/></Link></Card></div>
  </PanelShell>;
}
