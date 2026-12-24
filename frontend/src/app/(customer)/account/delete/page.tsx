"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { customerLinks } from "@/modules/navigation/panels";

export default function CustomerDeleteAccountPage() {
  const [confirmText, setConfirmText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <RoleSidebarShell roleLabel="Customer" title="Delete My Account" eyebrow="Support & Account" navItems={customerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card className="max-w-lg border-red-200 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-base text-red-600">Account Deletion Request</CardTitle>
            <CardDescription>
              Deleting your account will permanently anonymize your profile and close active sessions. Type DELETE to confirm.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Type DELETE to confirm" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            <Button
              variant="destructive"
              disabled={confirmText !== "DELETE"}
              onClick={() => setMsg("Account deletion request recorded. Support will complete verification within 24 hours.")}
            >
              Confirm Account Deletion
            </Button>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
