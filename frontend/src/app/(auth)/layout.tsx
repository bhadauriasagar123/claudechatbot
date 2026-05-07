import * as React from "react";
import Link from "next/link";

import { GuestGuard } from "@/components/auth-guard";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <GuestGuard>
      <div className="relative flex min-h-screen w-full overflow-hidden">
        {/* Left brand panel — Vercel/Linear-style, hidden on mobile */}
        <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-border bg-card px-12 py-10 lg:flex xl:w-[44%]">
          <div className="absolute inset-0 -z-10 bg-conic-accent opacity-50" />
          <div
            className="absolute inset-0 -z-10 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />

          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight"
          >
            <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background text-[11px] font-bold">
              C
            </span>
            <span>Claude Chatbot</span>
          </Link>

          <div className="space-y-6">
            <p className="text-2xl font-medium leading-snug tracking-tight text-foreground/90 text-balance">
              The fastest way to ship a premium AI chat experience.
              <br />
              <span className="text-muted-foreground">
                Streaming, auth, and a polished UI — out of the box.
              </span>
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse-soft" />
              <span>End-to-end streaming · JWT auth · PostgreSQL</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Claude Chatbot · Built on Next.js + ASP.NET Core
          </p>
        </aside>

        {/* Right panel — form */}
        <main className="relative flex flex-1 flex-col">
          <header className="flex items-center justify-between px-6 py-5 lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
            >
              <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background text-[11px] font-bold">
                C
              </span>
              Claude Chatbot
            </Link>
          </header>
          <div className="flex flex-1 items-center justify-center px-6 py-10 sm:py-16">
            <div className="w-full max-w-sm animate-fade-in-up">{children}</div>
          </div>
        </main>
      </div>
    </GuestGuard>
  );
}
