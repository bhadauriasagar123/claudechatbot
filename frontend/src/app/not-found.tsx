import * as React from "react";
import Link from "next/link";
import { Compass, MessageSquareDashed } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center animate-fade-in-up">
        <div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-card-muted text-muted-foreground ring-1 ring-border">
          <MessageSquareDashed className="h-5 w-5" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          We couldn&rsquo;t find that page
        </h1>
        <p className="mt-2 text-sm text-muted-foreground text-balance">
          The link might be broken, or the page may have been moved. Let&rsquo;s
          get you back on track.
        </p>

        <div className="mt-8 flex items-center justify-center gap-2">
          <Button asChild variant="primary">
            <Link href="/">
              <Compass className="h-4 w-4" />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
