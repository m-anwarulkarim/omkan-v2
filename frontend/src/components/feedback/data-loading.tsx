"use client";

import { Skeleton } from "@/components/ui/skeleton";

interface DataLoadingProps {
  rows?: number;
  columns?: number;
}

export function DataLoading({ rows = 5, columns = 4 }: DataLoadingProps) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1 rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}
