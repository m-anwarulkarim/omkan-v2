"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerSupportTicketPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Support Ticket" eyebrow="Support & Communication" navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">Open Seller Support Ticket</CardTitle>
            <CardDescription>Contact platform administrators for account, payout, or order assistance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Ticket Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Textarea rows={4} placeholder="Describe your issue..." value={body} onChange={(e) => setBody(e.target.value)} />
            <Button onClick={() => { if (!subject.trim()) return; setMsg("Support ticket submitted."); setSubject(""); setBody(""); }}>
              Submit Ticket
            </Button>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
