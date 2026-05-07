"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

const layers = [
  {
    label: "Frontend",
    title: "Next.js 16 · TS · Tailwind v4",
    bullets: ["App Router + RSC", "shadcn-style primitives", "SSE streaming UI"],
  },
  {
    label: "Backend",
    title: "ASP.NET Core 9 · Clean Architecture",
    bullets: ["Domain / Application / Infra / API", "FluentValidation-ready", "Serilog structured logs"],
  },
  {
    label: "Database",
    title: "PostgreSQL 16 · EF Core 9",
    bullets: ["Identity tables", "Composable migrations", "User-scoped queries"],
  },
  {
    label: "AI",
    title: "OpenAI · streaming + usage",
    bullets: ["Token limits", "stream_options.usage", "Granular error mapping"],
  },
];

export function StackShowcase() {
  return (
    <Section id="showcase" spacing="md">
      <Container>
        <div className="rounded-2xl border border-border bg-card-muted/40 p-8 sm:p-12">
          <div className="grid gap-12 md:grid-cols-[1fr_1.2fr]">
            <div>
              <Badge variant="outline">The stack</Badge>
              <h2 className="mt-5 text-balance text-3xl sm:text-4xl font-semibold tracking-tight">
                From typed DTO to relational row — no magic strings.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Each layer owns its contracts: <code className="rounded bg-card-muted px-1.5 py-0.5 text-xs">SendMessageRequest</code>
                {" "}flows through validation and services into EF configurations that mirror Postgres indexes exactly.
              </p>
              <div className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground">
                <span>See seeded conversations after first boot.</span>
                <ArrowRight className="size-4" />
              </div>
            </div>

            <div className="grid gap-3">
              {layers.map((l, i) => (
                <motion.div
                  key={l.label}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="surface-card flex flex-col gap-2 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
                      {l.label}
                    </span>
                    <span className="font-medium tracking-tight">{l.title}</span>
                  </div>
                  <ul className="mt-1 grid grid-cols-1 gap-1.5 text-sm text-muted-foreground sm:grid-cols-3">
                    {l.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-1.5">
                        <Check className="size-3.5 text-accent" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
