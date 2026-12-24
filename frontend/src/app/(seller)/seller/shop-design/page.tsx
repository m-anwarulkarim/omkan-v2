"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerShopDesignPage() {
  const [navBg, setNavBg] = useState("#5B346C");
  const [navText, setNavText] = useState("white");
  const [layout, setLayout] = useState("modern");
  const [saved, setSaved] = useState(false);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Shop Design" eyebrow="Content & Design" navItems={sellerLinks}>
      <div className="space-y-4">
        {saved && <Alert><AlertDescription>Shop storefront design preferences saved.</AlertDescription></Alert>}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Storefront & Sidebar Theme</CardTitle>
            <CardDescription>Customize your shop banner layout and seller branding colors.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Navbar Background Color</Label>
              <Input value={navBg} onChange={(e) => setNavBg(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Navbar Text Color</Label>
              <Select value={navText} onValueChange={setNavText}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="white">White</SelectItem>
                  <SelectItem value="black">Black</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Storefront Layout</Label>
              <Select value={layout} onValueChange={setLayout}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="modern">Modern Grid</SelectItem>
                  <SelectItem value="classic">Classic Showcase</SelectItem>
                  <SelectItem value="minimal">Minimalist</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-3">
              <Button onClick={() => setSaved(true)}>Save Shop Design</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
