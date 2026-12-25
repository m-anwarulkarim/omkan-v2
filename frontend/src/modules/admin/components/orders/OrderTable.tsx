"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataLoading } from "@/components/feedback/data-loading";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { apiFetch } from "@/lib/api";

interface AdminOrder {
  id: string;
  order_number: string;
  status: string;
  fulfillment_status: string;
  currency: string;
  total_minor: number;
  created_at?: string;
}

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "default",
  packed: "secondary",
  ready_to_ship: "default",
  shipped: "default",
  delivered: "default",
  cancelled: "destructive",
};

export function OrderTable() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  function load() {
    setIsLoading(true);
    setError(null);
    const qs = statusFilter === "all" ? "" : `?status=${encodeURIComponent(statusFilter)}`;
    apiFetch<AdminOrder[]>(`/admin/orders${qs}`)
      .then((r) => setOrders(r.data ?? []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => { load(); }, [statusFilter]);

  const filtered = orders.filter((o) => {
    if (!search) return true;
    return o.order_number.toLowerCase().includes(search.toLowerCase());
  });

  if (isLoading) return <DataLoading rows={6} columns={5} />;
  if (error) return <DataLoadError message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search by order number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="packed">Packed</SelectItem>
              <SelectItem value="ready_to_ship">Ready to Ship</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {filtered.length} order{filtered.length !== 1 ? "s" : ""}
          </span>
          <Button variant="outline" size="sm" asChild>
            <a href="/api/v1/admin/reports/orders.csv" target="_blank" rel="noreferrer">
              Export CSV
            </a>
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fulfillment</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="text-sm font-medium">{o.order_number}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[o.status] ?? "secondary"} className="text-[10px]">
                        {o.status.replaceAll("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {o.fulfillment_status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {(o.total_minor / 100).toFixed(2)} {o.currency}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/admin/orders/${o.id}`}>View Details</Link>
                      </Button>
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
