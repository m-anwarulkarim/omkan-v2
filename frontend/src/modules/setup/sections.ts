import { Cloud, Database, HardDrive, KeyRound, PlugZap, ShieldCheck } from "lucide-react";

export const setupSections = [
  { slug: "database", title: "Database", description: "PostgreSQL connections, migrations and backups", icon: Database, tone: "blue" },
  { slug: "cache", title: "Cache & queues", description: "Redis, rate limits and background work", icon: HardDrive, tone: "violet" },
  { slug: "storage", title: "Media storage", description: "Object storage for shared files", icon: Cloud, tone: "teal" },
  { slug: "cdn", title: "CDN", description: "Public asset domain and caching", icon: Cloud, tone: "sky" },
  { slug: "security", title: "Security", description: "Tokens, access control and audit events", icon: ShieldCheck, tone: "rose" },
  { slug: "integrations", title: "Integrations", description: "Courier, payments and external services", icon: PlugZap, tone: "amber" },
] as const;

export type SetupSection = (typeof setupSections)[number];
