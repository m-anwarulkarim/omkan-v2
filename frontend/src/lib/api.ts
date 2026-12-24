export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: { page: number; limit: number; total: number };
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== "undefined" ? "/api/v1" : "http://localhost:8080/api/v1");

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 204) {
    return { success: true, data: null as T };
  }
  const body = (await res.json()) as ApiEnvelope<T> & { error?: string };
  if (!res.ok) {
    throw new Error(body.error ?? body.message ?? `Request failed (${res.status})`);
  }
  return body;
}
