import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function RolePage({ role, detail }: { role: string; detail: string }) {
  return <main className="role-page"><Link href="/" className="back-link"><ArrowLeft size={16}/> Home</Link><div className="role-card"><p className="eyebrow">OMKAN V2 / {role.toUpperCase()}</p><h1>{role} workspace</h1><p>{detail}</p><span className="status-pill">Foundation ready · Features pending</span></div></main>;
}
