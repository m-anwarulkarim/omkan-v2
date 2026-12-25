"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface SectionField {
  key: string;
  label: string;
  placeholder?: string;
}

interface SectionConfig {
  enableKey?: string;
  title: string;
  description: string;
  bgColorKey?: string;
  fields?: SectionField[];
}

const SECTIONS: SectionConfig[] = [
  {
    title: "Hero Slider",
    description: "Background behind the top slider and category rail. Slides are managed in Website → Banners.",
    bgColorKey: "slider_section_bg_color",
  },
  {
    enableKey: "enable_featured_categories",
    title: "Featured Categories",
    description: "Round category icons shown under the hero banner.",
  },
  {
    enableKey: "enable_flash_deal",
    title: "Flash Deal",
    description: "Countdown flash-sale carousel. Deals are managed in Marketing → Flash Sales.",
    bgColorKey: "flash_deal_bg_color",
  },
  {
    enableKey: "enable_todays_deal",
    title: "Today's Deal",
    description: "Products tagged \"todays_deal\" in the catalog.",
    bgColorKey: "todays_deal_section_bg_color",
  },
  {
    enableKey: "enable_featured_products",
    title: "Featured Products",
    description: "Products tagged \"featured\" in the catalog.",
  },
  {
    enableKey: "enable_preorder_banner_1",
    title: "Preorder Banner",
    description: "Promotional banner shown above the preorder shelf.",
  },
  {
    enableKey: "enable_preorder_featured_products",
    title: "Preorder Products",
    description: "Products with an active preorder configuration.",
  },
  {
    enableKey: "enable_best_selling_products",
    title: "Best Selling Products",
    description: "Ranked by completed order quantity.",
  },
  {
    enableKey: "enable_new_products",
    title: "New Arrivals",
    description: "Most recently published products.",
  },
  {
    enableKey: "enable_auction_products",
    title: "Auction Products",
    description: "Products with an active auction configuration.",
  },
  {
    enableKey: "enable_coupon_section",
    title: "Coupons & Vouchers",
    description: "Active coupon codes. Coupons are managed in Marketing → Coupons.",
    bgColorKey: "cupon_background_color",
    fields: [
      { key: "cupon_title", label: "Section Title", placeholder: "Coupons & Vouchers" },
      { key: "cupon_subtitle", label: "Section Subtitle", placeholder: "Collect active promo codes and save instantly at checkout." },
    ],
  },
  {
    enableKey: "enable_category_wise_products_section",
    title: "Shop by Category",
    description: "Product shelves grouped by the home categories above.",
  },
  {
    enableKey: "enable_classified_products_sections",
    title: "Classified Products",
    description: "Buyer-to-buyer listings. Listings are managed in Classified.",
    fields: [
      { key: "classified_banner_image_small", label: "Banner Storage Key", placeholder: "classifieds/banner.jpg" },
    ],
  },
  {
    enableKey: "enable_top_sellers_section",
    title: "Top Sellers",
    description: "Shops ranked by approved review count.",
  },
  {
    enableKey: "enable_top_brands_section",
    title: "Top Brands",
    description: "Brands ranked by published product count.",
  },
];

function isEnabled(value: string | undefined): boolean {
  return value === "1" || value?.toLowerCase() === "true";
}

export default function HomepageSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ settings: Record<string, string> }>("/admin/storefront/settings")
      .then((r) => setSettings(r.data?.settings ?? {}))
      .catch(() => setMsg("Failed to load settings."))
      .finally(() => setLoading(false));
  }, []);

  function setField(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function toggleSection(key: string, next: boolean) {
    setField(key, next ? "1" : "0");
  }

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      await apiFetch("/admin/storefront/settings", {
        method: "PATCH",
        body: JSON.stringify(settings),
      });
      setMsg("Home page settings saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <RoleSidebarShell
      roleLabel="Admin"
      title="Homepage Settings"
      eyebrow="Website"
      navItems={adminLinks}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Control which sections appear on the customer home page, and their colors and titles.
        </p>
        <Button onClick={handleSave} disabled={loading || saving} className="gap-2">
          <Save size={15} />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
      {msg && <p className="mb-4 text-xs font-medium text-emerald-600">{msg}</p>}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading settings...</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {SECTIONS.map((section) => (
            <Card key={section.title}>
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
                <div>
                  <CardTitle className="text-sm">{section.title}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">{section.description}</p>
                </div>
                {section.enableKey && (
                  <Switch
                    checked={isEnabled(settings[section.enableKey])}
                    onCheckedChange={(val) => toggleSection(section.enableKey!, val)}
                  />
                )}
              </CardHeader>
              {(section.bgColorKey || section.fields) && (
                <CardContent className="space-y-3 pt-0">
                  {section.bgColorKey && (
                    <div className="space-y-1">
                      <Label className="text-xs">Background Color</Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings[section.bgColorKey] || "#ffffff"}
                          onChange={(e) => setField(section.bgColorKey!, e.target.value)}
                          className="h-9 w-10 cursor-pointer rounded border"
                        />
                        <Input
                          value={settings[section.bgColorKey] || ""}
                          onChange={(e) => setField(section.bgColorKey!, e.target.value)}
                          placeholder="#ffffff"
                          className="h-9 flex-1 font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}
                  {section.fields?.map((field) => (
                    <div key={field.key} className="space-y-1">
                      <Label className="text-xs">{field.label}</Label>
                      <Input
                        value={settings[field.key] || ""}
                        onChange={(e) => setField(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="h-9 text-xs"
                      />
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </RoleSidebarShell>
  );
}
