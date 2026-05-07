"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GradientText } from "@/components/ui/gradient-text";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <BackgroundFx />

      <Container size="default" className="relative z-10 pt-24 pb-20 sm:pt-32 sm:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge variant="accent" className="mx-auto">
            <Sparkles className="size-3.5" /> Portfolio · Full-stack AI chat reference
          </Badge>

          <h1
            className={[
              "mt-6 text-balance text-5xl sm:text-6xl md:text-7xl font-semibold leading-[0.98] tracking-tight",
            ].join(" ")}
          >
            <GradientText>Ship-grade AI chat,</GradientText>
            <br />
            <span className="text-shimmer">beautifully wired.</span>
          </h1>

          <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            A demonstration-ready stack that pairs a streaming Next.js dashboard with an
            ASP.NET&nbsp;Core API, PostgreSQL persistence, and OpenAI — all documented so reviewers can run it in minutes.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="/register">
                Start exploring <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#features">Explore features</Link>
            </Button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success animate-pulse-soft" />
              Demo data & seeded conversations included
            </span>
            <span aria-hidden>·</span>
            <span>Open source · fork-friendly</span>
          </div>
        </motion.div>

        <ProductPreview />
      </Container>
    </section>
  );
}

function BackgroundFx() {
  return (
    <>
      {/* Soft grid */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]"
      >
        <div
          className="h-full w-full opacity-[0.18] dark:opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Conic accent glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-120px] -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-conic-accent blur-3xl opacity-70"
      />
    </>
  );
}

function ProductPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="mt-16 flex justify-center"
    >
      <div className="relative w-full max-w-4xl">
        {/* Decorative outer glow */}
        <div
          aria-hidden
          className="absolute -inset-4 -z-10 rounded-[28px] bg-gradient-to-br from-accent/30 via-accent/0 to-accent/30 blur-2xl opacity-60"
        />

        <div className="surface-card overflow-hidden rounded-2xl">
          {/* Faux window chrome */}
          <div className="flex items-center gap-2 border-b border-border/70 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-foreground/10" />
            <span className="size-2.5 rounded-full bg-foreground/10" />
            <span className="size-2.5 rounded-full bg-foreground/10" />
            <span className="ml-3 text-xs text-muted-foreground tracking-tight">
              chat.claude-chatbot.local
            </span>
          </div>

          {/* Faux conversation */}
          <div className="grid sm:grid-cols-[200px_1fr]">
            <div className="hidden border-r border-border/70 p-4 text-xs text-muted-foreground sm:block">
              <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
                Conversations
              </div>
              {[ 
                "Portfolio demo · Welcome",
                "Clean Architecture layers",
                "Markdown & tables in chat",
                "Elevator pitch · AI workspace",
              ].map((t, i) => (
                <div
                  key={t}
                  className={
                    "mt-1.5 truncate rounded-md px-2 py-1.5 " +
                    (i === 0
                      ? "bg-card-muted text-foreground"
                      : "hover:bg-card-muted/60")
                  }
                >
                  {t}
                </div>
              ))}
            </div>

            <div className="space-y-4 p-5">
              <Bubble role="user">
                Walk me through JWT vs cookies for a streaming SPA — keep it practical.
              </Bubble>
              <Bubble role="assistant" streaming>
                Bearer JWTs work cleanly with SSE fetch and Authorization headers — ideal for this
                demo. HttpOnly cookies keep secrets out of JavaScript but need CSRF care and refresh-token choreography…
              </Bubble>

              <div className="surface-card mt-2 flex items-center gap-2 rounded-xl px-3 py-2.5">
                <div className="flex-1 truncate text-sm text-muted-foreground">
                  Reply to assistant…
                </div>
                <Button size="sm" variant="accent">
                  Send <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Bubble({
  role,
  streaming,
  children,
}: {
  role: "user" | "assistant";
  streaming?: boolean;
  children: React.ReactNode;
}) {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl bg-foreground px-4 py-2.5 text-sm text-background shadow-sm">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] rounded-2xl border border-border bg-card px-4 py-2.5 text-sm leading-relaxed text-foreground/90">
        {children}
        {streaming ? (
          <span className="ml-0.5 inline-block h-3 w-1 translate-y-[2px] animate-pulse-soft bg-foreground/70" />
        ) : null}
      </div>
    </div>
  );
}
