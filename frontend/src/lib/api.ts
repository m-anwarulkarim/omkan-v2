export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: { page: number; limit: number; total: number };
}

interface SessionData {
  access_token: string;
  expires_in: number;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== "undefined" ? "/api/v1" : "http://localhost:8080/api/v1");

// /auth/login and /auth/refresh return the access token in the response
// body, not a cookie (the backend only sets an httpOnly refresh-token
// cookie). Keep it in memory and attach it as a bearer header, since
// nothing else carries it between requests.
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

async function rawFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<{ res: Response; body: (ApiEnvelope<T> & { error?: string }) | null }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 204) {
    return { res, body: null };
  }
  const body = (await res.json()) as ApiEnvelope<T> & { error?: string };
  return { res, body };
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const { res, body } = await rawFetch<SessionData>("/auth/refresh", { method: "POST" });
        if (!res.ok || !body?.data?.access_token) {
          setAccessToken(null);
          return null;
        }
        setAccessToken(body.data.access_token);
        return body.data.access_token;
      } catch {
        setAccessToken(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

const AUTH_PATHS_WITHOUT_REFRESH = new Set(["/auth/login", "/auth/refresh", "/auth/logout"]);

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  let { res, body } = await rawFetch<T>(path, init);

  if (res.status === 401 && !AUTH_PATHS_WITHOUT_REFRESH.has(path)) {
    const token = await refreshAccessToken();
    if (token) {
      ({ res, body } = await rawFetch<T>(path, init));
    }
  }

  if (res.status === 204) {
    return { success: true, data: null as T };
  }
  if (!res.ok) {
    throw new Error(body?.error ?? body?.message ?? `Request failed (${res.status})`);
  }
  return body as ApiEnvelope<T>;
}
