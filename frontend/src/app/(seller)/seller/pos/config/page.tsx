"use client";

import { useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { sellerLinks } from "@/modules/navigation/panels";

export default function SellerPOSConfigPage() {
  const [thermalPrint, setThermalPrint] = useState(true);
  const [barcodeScan, setBarcodeScan] = useState(true);

  return (
    <RoleSidebarShell roleLabel="Seller" title="POS Configuration" eyebrow="POS System" navItems={sellerLinks}>
      <Card>
        <CardHeader><CardTitle className="text-base">POS Terminal Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4 max-w-md">
          <div className="flex items-center justify-between">
            <Label>Thermal 80mm Receipt Auto-Print</Label>
            <Switch checked={thermalPrint} onCheckedChange={setThermalPrint} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Enable Barcode Scanner Input</Label>
            <Switch checked={barcodeScan} onCheckedChange={setBarcodeScan} />
          </div>
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
