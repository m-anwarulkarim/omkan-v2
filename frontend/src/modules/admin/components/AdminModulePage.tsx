"use client";

import { useEffect, useState } from "react";
import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { adminLinks } from "@/modules/navigation/panels";

export function AdminModulePage({
  title,
  eyebrow,
  description,
  endpoint,
}: {
  title: string;
  eyebrow: string;
  description: string;
  endpoint?: string;
}) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!endpoint) {
      setLoaded(true);
      return;
    }
    apiFetch<unknown>(endpoint)
      .then((r) => {
        if (Array.isArray(r.data)) {
          setRows(r.data as Record<string, unknown>[]);
        } else if (r.data && typeof r.data === "object") {
          setRows([r.data as Record<string, unknown>]);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [endpoint]);

  const cols = rows.length > 0 ? Object.keys(rows[0]).slice(0, 5) : [];

  return (
    <RoleSidebarShell roleLabel="Admin" title={title} eyebrow={eyebrow} navItems={adminLinks}>
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {rows.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {cols.map((c) => (
                      <TableHead key={c} className="capitalize">{c.replaceAll("_", " ")}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 25).map((row, idx) => (
                    <TableRow key={idx}>
                      {cols.map((c) => {
                        const val = row[c];
                        return (
                          <TableCell key={c} className="text-xs">
                            {c === "status" ? (
                              <Badge variant="secondary">{String(val ?? "—")}</Badge>
                            ) : typeof val === "object" && val !== null ? (
                              JSON.stringify(val).slice(0, 60)
                            ) : (
                              String(val ?? "—")
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="px-6 pb-6 text-xs text-muted-foreground">
                {loaded ? "No records in this view yet." : "Loading..."}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
