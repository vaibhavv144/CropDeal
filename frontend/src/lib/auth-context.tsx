"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearToken, decodeJwt, getRole, getToken, isAuthenticated, setToken } from "@/lib/auth";
import type { Role } from "@/types/api";

interface AuthState {
  ready: boolean;
  authenticated: boolean;
  role: Role | null;
  email: string | null;
  login: (token: string) => Role | null;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const authed = isAuthenticated();
    setAuthenticated(authed);
    if (authed) {
      setRole(getRole());
      const token = getToken();
      setEmail(token ? (decodeJwt(token)?.email ?? null) : null);
    }
    setReady(true);
  }, []);

  const login = useCallback((token: string): Role | null => {
    setToken(token);
    const payload = decodeJwt(token);
    const newRole = payload?.roles?.[0] ?? null;
    setAuthenticated(true);
    setRole(newRole);
    setEmail(payload?.email ?? null);
    return newRole;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setAuthenticated(false);
    setRole(null);
    setEmail(null);
    router.replace("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ ready, authenticated, role, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
