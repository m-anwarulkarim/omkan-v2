"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { customerLinks } from "@/modules/navigation/panels";

interface AddressItem {
  id: string;
  label: string;
  recipient_name: string;
  line1: string;
  phone: string;
}

export default function CustomerProfilePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ name?: string; phone?: string; email?: string }>("/me/profile")
      .then((r) => {
        if (r.data) {
          setName(r.data.name ?? "");
          setPhone(r.data.phone ?? "");
          setEmail(r.data.email ?? "");
        }
      })
      .catch(() => {});
    apiFetch<AddressItem[]>("/account/addresses").then((r) => setAddresses(r.data ?? [])).catch(() => {});
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      setMsg("Profile updated successfully.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to update profile");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Customer" title="Manage Profile" eyebrow="Support & Account" navItems={customerLinks}>
      <div className="space-y-6">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={saveProfile} className="space-y-3">
                <div className="space-y-1.5"><Label>Full Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
                <div className="space-y-1.5"><Label>Email</Label><Input value={email} disabled /></div>
                <div className="space-y-1.5"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                <Button type="submit">Save Changes</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Saved Addresses ({addresses.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {addresses.length === 0 ? (
                <p className="text-muted-foreground">No saved delivery addresses yet.</p>
              ) : (
                addresses.map((a) => (
                  <div key={a.id} className="rounded-md border p-3">
                    <div className="font-semibold">{a.label} · {a.recipient_name}</div>
                    <div className="text-muted-foreground">{a.line1} ({a.phone})</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleSidebarShell>
  );
}
