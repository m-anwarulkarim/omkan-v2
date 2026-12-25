"use client";

import { RoleSidebarShell } from "@/components/layout/RoleSidebarShell";
import { DataLoadError } from "@/components/feedback/data-load-error";
import { DataLoading } from "@/components/feedback/data-loading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiFetch } from "@/lib/hooks/use-api-fetch";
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
  const { data, isLoading, error, refetch } = useApiFetch<unknown>(endpoint ?? null);

  const rows: Record<string, unknown>[] = Array.isArray(data)
    ? (data as Record<string, unknown>[])
    : data && typeof data === "object"
      ? [data as Record<string, unknown>]
      : [];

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
            {isLoading ? (
              <DataLoading rows={5} columns={cols.length || 4} />
            ) : error ? (
              <DataLoadError message={error} onRetry={refetch} />
            ) : rows.length > 0 ? (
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
                No records in this view yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </RoleSidebarShell>
  );
}
