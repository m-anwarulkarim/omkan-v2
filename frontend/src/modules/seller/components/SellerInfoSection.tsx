"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sellerLinks } from "@/modules/navigation/panels";

export function SellerInfoSection({
  title,
  eyebrow,
  description,
  inputLabel,
  inputPlaceholder,
  actionLabel,
  emptyText,
}: {
  title: string;
  eyebrow: string;
  description: string;
  inputLabel?: string;
  inputPlaceholder?: string;
  actionLabel?: string;
  emptyText?: string;
}) {
  const [val, setVal] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <RoleSidebarShell roleLabel="Seller" title={title} eyebrow={eyebrow} navItems={sellerLinks}>
      <div className="space-y-4">
        {msg && <Alert><AlertDescription>{msg}</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {inputLabel ? (
              <div className="flex max-w-md items-end gap-2">
                <div className="flex-1 space-y-1.5">
                  <Label>{inputLabel}</Label>
                  <Input placeholder={inputPlaceholder} value={val} onChange={(e) => setVal(e.target.value)} />
                </div>
                <Button
                  onClick={() => {
                    if (!val.trim()) return;
                    setMsg(`${title} updated.`);
                    setVal("");
                  }}
                >
                  {actionLabel ?? "Save"}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{emptyText ?? "No records found."}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
