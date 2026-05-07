"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { authApi } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import type { LoginRequest, RegisterRequest, UserDto } from "@/types/auth";

interface UseAuthReturn {
  user: UserDto | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (req: LoginRequest) => Promise<boolean>;
  register: (req: RegisterRequest) => Promise<boolean>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const expiresAt = useAuthStore((s) => s.expiresAt);
  const hydrated = useAuthStore((s) => s.hydrated);
  const setSession = useAuthStore((s) => s.setSession);
  const setUser = useAuthStore((s) => s.setUser);
  const clear = useAuthStore((s) => s.clear);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // `isAuthenticated` is derived purely from store state — no Date.now() at
  // render time. Token expiry is handled by the effect below, which schedules
  // a `clear()` exactly when the JWT expires.
  const isAuthenticated = !!accessToken;

  useEffect(() => {
    if (!expiresAt) return;
    const ms = new Date(expiresAt).getTime() - Date.now();
    if (ms <= 0) {
      clear();
      return;
    }
    const id = window.setTimeout(() => clear(), ms);
    return () => window.clearTimeout(id);
  }, [expiresAt, clear]);

  const login = useCallback(
    async (req: LoginRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authApi.login(req);
        setSession(session);
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Sign-in failed");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setSession],
  );

  const register = useCallback(
    async (req: RegisterRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await authApi.register(req);
        setSession(session);
        return true;
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Sign-up failed");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setSession],
  );

  const refreshMe = useCallback(async () => {
    if (!accessToken) return;
    try {
      const me = await authApi.me();
      setUser(me);
    } catch {
      /* ignored — 401s already trigger clear() via api-client handler */
    }
  }, [accessToken, setUser]);

  /* Auto-fetch /me once after hydration if we have a token but no user. */
  const fetchedOnce = useRef(false);
  useEffect(() => {
    if (!hydrated || !isAuthenticated || user || fetchedOnce.current) return;
    fetchedOnce.current = true;
    void refreshMe();
  }, [hydrated, isAuthenticated, user, refreshMe]);

  return {
    user,
    isAuthenticated,
    isHydrated: hydrated,
    isLoading,
    error,
    login,
    register,
    logout: clear,
    refreshMe,
  };
}
