import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { panels } from "@/modules/navigation/panels";

export function WorkspacesSection() {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Platform Workspaces</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {panels.map(({ href, title, description, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="transition hover:border-slate-400">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Icon size={20} className="text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-slate-500">{description}</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-slate-400" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
