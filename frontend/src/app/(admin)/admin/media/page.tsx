"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

interface MediaAsset {
  id: string;
  purpose: string;
  storage_key: string;
  mime_type: string;
  byte_size: number;
}

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);

  useEffect(() => {
    apiFetch<MediaAsset[]>("/admin/media").then((r) => setAssets(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Admin" title="Media Gallery" eyebrow="Catalog & CMS Assets" navItems={adminLinks}>
      <p className="mb-4 text-xs text-slate-500">
        Shows product, category, brand, and banner assets only (user, seller, and rider profile avatars/KYC files are excluded).
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {assets.length === 0 ? (
          <p className="text-sm text-slate-500">No gallery assets uploaded yet.</p>
        ) : (
          assets.map((a) => (
            <Card key={a.id}>
              <CardContent className="space-y-1 p-4 text-xs">
                <Badge variant="secondary">{a.purpose}</Badge>
                <p className="truncate font-mono font-medium">{a.storage_key}</p>
                <p className="text-slate-500">{a.mime_type} · {(a.byte_size / 1024).toFixed(1)} KB</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </RoleSidebarShell>
  );
}
