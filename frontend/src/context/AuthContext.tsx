import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AuthResponse, AuthUser } from '../types/garden';

const AUTH_STORAGE_KEY = 'terraceMaali_auth_v1';

interface StoredAuth {
  token: string;
  user: AuthUser;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (auth: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function loadStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    if (parsed?.token && parsed?.user?.email && !isTokenExpired(parsed.token)) {
      return parsed;
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<StoredAuth | null>(() => loadStoredAuth());

  useEffect(() => {
    const onUnauthorized = () => {
      setAuthState(null);
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('terracemaali:unauthorized', onUnauthorized);
    return () => window.removeEventListener('terraceMaali:unauthorized', onUnauthorized);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const login = (auth: AuthResponse) => {
      const next: StoredAuth = { token: auth.access_token, user: auth.user };
      setAuthState(next);
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    };

    const logout = () => {
      setAuthState(null);
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    };

    return {
      token: authState?.token ?? null,
      user: authState?.user ?? null,
      isAuthenticated: Boolean(authState?.token && authState?.user),
      login,
      logout,
    };
  }, [authState]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
