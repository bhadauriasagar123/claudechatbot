"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { setTokenProvider, setUnauthorizedHandler } from "@/lib/api-client";
import type { AuthResponse, UserDto } from "@/types/auth";

interface AuthState {
  user: UserDto | null;
  accessToken: string | null;
  /** ISO timestamp at which `accessToken` expires. */
  expiresAt: string | null;
  hydrated: boolean;

  setSession: (response: AuthResponse) => void;
  setUser: (user: UserDto | null) => void;
  clear: () => void;

  isAuthenticated: () => boolean;
  isExpired: () => boolean;
}

/**
 * Auth state — persisted to localStorage so a refresh keeps the user signed in.
 *
 * NOTE: Storing JWTs in localStorage is convenient but exposed to XSS. For a
 * production hardening you'd switch to httpOnly cookies (set by the API on
 * login) + a refresh-token endpoint. The shape here makes that swap trivial.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      expiresAt: null,
      hydrated: false,

      setSession: (response) =>
        set({
          user: response.user,
          accessToken: response.accessToken,
          expiresAt: response.expiresAt,
        }),

      setUser: (user) => set({ user }),

      clear: () =>
        set({ user: null, accessToken: null, expiresAt: null }),

      isAuthenticated: () => !!get().accessToken && !get().isExpired(),

      isExpired: () => {
        const exp = get().expiresAt;
        if (!exp) return true;
        return new Date(exp).getTime() <= Date.now();
      },
    }),
    {
      name: "claude-chatbot.auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user: s.user,
        accessToken: s.accessToken,
        expiresAt: s.expiresAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    },
  ),
);

/* ---------------------------------------------------------------------- */
/* Wire the auth store into the api-client so it can attach bearer tokens */
/* and react to 401s — without creating a circular import.                */
/* ---------------------------------------------------------------------- */
setTokenProvider(() => {
  const s = useAuthStore.getState();
  if (s.isExpired()) return null;
  return s.accessToken;
});

setUnauthorizedHandler(() => {
  useAuthStore.getState().clear();
});
