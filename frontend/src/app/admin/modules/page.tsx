import { PanelShell } from "@/components/panel-shell";
import { Card } from "@/components/ui/card";

const modules = ["Catalog & products", "Orders & checkout", "Customers & identity", "Sellers", "Riders & delivery", "Couriers", "Payments & finance", "Promotions", "Content & design", "Reports"];
export default function ModulesPage() {
  return <PanelShell eyebrow="ADMIN / MODULES" title="Business modules"><p className="intro">The live feature inventory is documented. Modules will be implemented and verified one by one, with routes and permissions for each role.</p>
    <div className="module-grid">{modules.map((module, index) => <Card className="module-card" key={module}><span>{String(index + 1).padStart(2,"0")}</span><h2>{module}</h2><p>Implementation pending</p></Card>)}</div></PanelShell>;
}
