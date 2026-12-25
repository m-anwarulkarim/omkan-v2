"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataLoading } from "@/components/feedback/data-loading";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { apiFetch } from "@/lib/api";

interface SellerRow {
  id: string;
  email: string;
  verification_status: string;
  shop_name: string;
  shop_status: string;
}

const KYC_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  approved: "default",
  pending: "outline",
  rejected: "destructive",
};

export function SellerTable() {
  const [rows, setRows] = useState<SellerRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  function load() {
    setIsLoading(true);
    setError(null);
    apiFetch<SellerRow[]>("/admin/sellers")
      .then((r) => setRows(r.data ?? []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    await apiFetch(`/admin/sellers/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    }).catch(() => {});
    load();
  }

  const filtered = rows.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.email.toLowerCase().includes(q) || (s.shop_name ?? "").toLowerCase().includes(q);
  });

  if (isLoading) return <DataLoading rows={5} columns={4} />;
  if (error) return <DataLoadError message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search by email or shop name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <span className="ml-auto text-xs text-muted-foreground">
          {filtered.length} seller{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Shop Name</TableHead>
                <TableHead>KYC Status</TableHead>
                <TableHead>Shop Status</TableHead>
                <TableHead className="text-right">Moderation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No sellers found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-sm">{s.email}</TableCell>
                    <TableCell className="text-sm font-medium">{s.shop_name || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={KYC_BADGE[s.verification_status] ?? "secondary"} className="text-[10px]">
                        {s.verification_status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">{s.shop_status}</Badge>
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button size="sm" onClick={() => decide(s.id, "approved")}>Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => decide(s.id, "rejected")}>Reject</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
