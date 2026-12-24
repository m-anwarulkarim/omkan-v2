"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { sellerLinks } from "@/modules/navigation/panels";

interface MediaRow {
  id: string;
  owner_type: string;
  storage_key: string;
  content_type: string;
  byte_size: number;
  created_at: string;
}

export default function SellerMediaPage() {
  const [files, setFiles] = useState<MediaRow[]>([]);

  useEffect(() => {
    apiFetch<MediaRow[]>("/seller/media").then((r) => setFiles(r.data ?? [])).catch(() => {});
  }, []);

  return (
    <RoleSidebarShell roleLabel="Seller" title="Uploaded Files" eyebrow="Content & Design" navItems={sellerLinks}>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Storage Key</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {files.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">No uploaded files yet.</TableCell></TableRow>
              ) : (
                files.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell className="font-mono text-xs">{f.storage_key}</TableCell>
                    <TableCell><Badge variant="secondary">{f.content_type}</Badge></TableCell>
                    <TableCell className="text-xs">{Math.round(f.byte_size / 1024)} KB</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </RoleSidebarShell>
  );
}
