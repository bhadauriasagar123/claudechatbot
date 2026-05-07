"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/hooks";

interface AuthGuardProps {
  children: React.ReactNode;
  /** Where to send unauthenticated users. */
  redirectTo?: string;
}

/**
 * Client-side route protection: redirects to `/login` (or `redirectTo`)
 * once the auth store has hydrated and we're confident there's no session.
 *
 * While hydrating we render a centered loader to avoid the flash-of-protected
 * content + flash-of-redirect dance.
 */
export function AuthGuard({ children, redirectTo = "/login" }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuth();

  React.useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isHydrated, isAuthenticated, redirectTo, router]);

  if (!isHydrated || !isAuthenticated) {
    return <FullScreenLoader />;
  }

  return <>{children}</>;
}

interface GuestGuardProps {
  children: React.ReactNode;
  /** Where to send already-authenticated users. */
  redirectTo?: string;
}

/**
 * Inverse of `AuthGuard` — used to keep authenticated users out of
 * `/login` and `/register`.
 */
export function GuestGuard({ children, redirectTo = "/dashboard" }: GuestGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuth();

  React.useEffect(() => {
    if (isHydrated && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isHydrated, isAuthenticated, redirectTo, router]);

  if (!isHydrated) {
    return <FullScreenLoader />;
  }

  if (isAuthenticated) {
    return <FullScreenLoader />;
  }

  return <>{children}</>;
}

function FullScreenLoader() {
  return (
    <div
      className="flex h-[60vh] w-full items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}
