"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[GlobalError]", error);
    }
    // In production you'd `void reportError(error)` here (Sentry, etc).
  }, [error]);

  return (
    <main className="flex min-h-screen w-full items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center animate-fade-in-up">
        <div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/30">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-muted-foreground text-balance">
          An unexpected error happened while rendering this page. We&rsquo;ve
          logged the issue — try again, or head back to a safe page.
        </p>

        {error.digest ? (
          <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-card-muted px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
            digest <span className="text-foreground">{error.digest}</span>
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-center gap-2">
          <Button variant="primary" onClick={() => reset()}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
