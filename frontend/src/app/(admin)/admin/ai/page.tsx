import { AdminSettingsPanel } from "@/modules/admin/components/AdminSettingsPanel";

export default function AdminAiPage() {
  return (
    <AdminSettingsPanel
      title="AI Configuration & Quota"
      eyebrow="AI Tools"
      description="Configure AI content generation provider and monthly token quota limits."
      fields={[
        { key: "ai.provider", label: "AI Provider", placeholder: "gemini | openai" },
        { key: "ai.monthly_token_quota", label: "Monthly Token Quota", placeholder: "100000" },
      ]}
    />
  );
}
