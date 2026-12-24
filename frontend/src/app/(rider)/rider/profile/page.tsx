"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { riderLinks } from "@/modules/navigation/panels";

export default function RiderProfilePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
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
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      setMsg("Rider profile updated.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to update profile");
    }
  }

  return (
    <RoleSidebarShell roleLabel="Rider" title="Manage Profile" eyebrow="Account" navItems={riderLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">Rider Profile</CardTitle>
            <CardDescription>Keep your contact name and phone number up to date for dispatchers and customers.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={email} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <Button type="submit">Save Profile</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
