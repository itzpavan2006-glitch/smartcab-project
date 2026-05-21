// Tiny API client that talks to the Spring Boot backend.
// Override the base URL at runtime: localStorage.setItem('apiBase', 'http://localhost:8081')
const DEFAULT_BASE = "http://localhost:8081";

export function getApiBase(): string {
  if (typeof window === "undefined") return DEFAULT_BASE;
  return window.localStorage.getItem("apiBase") || DEFAULT_BASE;
}

export function setApiBase(url: string) {
  window.localStorage.setItem("apiBase", url);
}

function authHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = window.localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function api<T = any>(
  path: string,
  opts: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    let msg = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      msg = body.error || body.message || msg;
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type AuthUser = {
  token: string;
  role: "CUSTOMER" | "DRIVER" | "ADMIN";
  userId: number;
  name: string;
};

export function saveSession(u: AuthUser) {
  localStorage.setItem("token", u.token);
  localStorage.setItem("role", u.role);
  localStorage.setItem("userId", String(u.userId));
  localStorage.setItem("name", u.name);
}
export function clearSession() {
  ["token", "role", "userId", "name"].forEach((k) => localStorage.removeItem(k));
}
export function getSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("token");
  if (!token) return null;
  return {
    token,
    role: (localStorage.getItem("role") as AuthUser["role"]) || "CUSTOMER",
    userId: Number(localStorage.getItem("userId") || 0),
    name: localStorage.getItem("name") || "",
  };
}
