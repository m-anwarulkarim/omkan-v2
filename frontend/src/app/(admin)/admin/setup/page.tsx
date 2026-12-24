"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";
import { setupSections } from "@/modules/setup/sections";

export default function SetupHome() {
  const [guestCheckout, setGuestCheckout] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Record<string, string>>("/admin/settings")
      .then((r) => {
        const val = (r.data?.["checkout.guest_enabled"] ?? "true").toLowerCase();
        setGuestCheckout(val !== "false" && val !== "0" && val !== "no");
      })
      .catch(() => {});
  }, []);

  async function toggleGuestCheckout(nextVal: boolean) {
    setGuestCheckout(nextVal);
    setMsg(null);
    try {
      await apiFetch("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ key: "checkout.guest_enabled", value: nextVal ? "true" : "false" }),
      });
      setMsg(nextVal ? "Guest checkout enabled (anyone can order without login)." : "Guest checkout disabled (login required to order).");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to save setting");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Admin" title="Platform Setup" eyebrow="Infrastructure & Security" navItems={adminLinks}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Checkout &amp; Guest Order Policy</CardTitle>
            <CardDescription>Control whether visitors can place orders without logging in or must create an account first.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between max-w-lg rounded-lg border p-4">
              <div>
                <Label className="text-sm font-semibold">Allow Guest Checkout</Label>
                <p className="text-xs text-muted-foreground">Default ON: anyone can order using Name, Phone &amp; Address.</p>
              </div>
              <Switch checked={guestCheckout} onCheckedChange={toggleGuestCheckout} />
            </div>
            {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {setupSections.map(({ slug, title, description, icon: Icon }) => (
            <Link key={slug} href={`/admin/setup/${slug}`}>
              <Card className="h-full transition hover:border-emerald-500">
                <CardHeader className="flex flex-row items-center gap-3 pb-2">
                  <Icon size={20} className="text-emerald-600" />
                  <CardTitle className="text-sm">{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">{description}</CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </RoleSidebarShell>
  );
}
