import { PanelShell } from "@/components/panel-shell";
import { SetupGrid } from "@/components/setup-grid";

export default function SetupHome() {
  return <PanelShell eyebrow="ADMIN / SETUP" title="Platform setup"><p className="intro">Core services have their own pages so settings stay easy to find and extend.</p><SetupGrid/></PanelShell>;
}
