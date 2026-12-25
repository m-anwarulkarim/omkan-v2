"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface UseApiFetchResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApiFetch<T>(endpoint: string | null): UseApiFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(!!endpoint);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    if (!endpoint) return;
    setIsLoading(true);
    setError(null);
    apiFetch<T>(endpoint)
      .then((r) => setData(r.data))
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Failed to load data";
        setError(message);
      })
      .finally(() => setIsLoading(false));
  }, [endpoint]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, error, refetch };
}
