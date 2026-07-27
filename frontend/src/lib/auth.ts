import type { JwtPayload, Role } from "@/types/api";

const TOKEN_KEY = "token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(normalized)) as JwtPayload;
  } catch {
    return null;
  }
}

export function getPayload(): JwtPayload | null {
  const token = getToken();
  return token ? decodeJwt(token) : null;
}

export function getRole(): Role | null {
  return getPayload()?.roles?.[0] ?? null;
}

export function isAuthenticated(): boolean {
  const payload = getPayload();
  return !!payload && payload.exp * 1000 > Date.now();
}
