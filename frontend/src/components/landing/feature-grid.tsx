"use client";

import * as React from "react";
import { motion } from "motion/react";
import {
  Bolt,
  Database,
  GitBranch,
  Lock,
  Sparkles,
  Waves,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

const features: Feature[] = [
  {
    title: "Streaming-first UX",
    description:
      "Server-Sent Events end-to-end: tokens arrive live in the dashboard while ASP.NET orchestrates OpenAI responses.",
    icon: Waves,
  },
  {
    title: "JWT + Identity",
    description:
      "ASP.NET Identity for users, short-lived bearer tokens for APIs, rate limiting partitions per IP or account.",
    icon: Lock,
  },
  {
    title: "Postgres + EF Core",
    description:
      "Relational history with cascading deletes, paged conversation lists, and startup migrations in Development.",
    icon: Database,
  },
  {
    title: "Demo-ready dataset",
    description:
      "PortfolioDemo seed creates a reviewer account plus Markdown-heavy conversations — zero manual fixtures.",
    icon: Sparkles,
  },
  {
    title: "Clean Architecture",
    description:
      "Domain → Application → Infrastructure → API: inward dependencies, explicit interfaces, fully unit-testable seams.",
    icon: GitBranch,
  },
  {
    title: "Production polish",
    description:
      "Serilog file rotation, health/live vs ready probes, compression (SSE-safe), CSP headers on the Next.js shell.",
    icon: Bolt,
  },
];

export function FeatureGrid() {
  return (
    <Section id="features" spacing="lg">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-accent">
            Highlights for reviewers
          </p>
          <h2 className="mt-4 text-balance text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight">
            Everything interviewers ask about — wired for real.
          </h2>
          <p className="mt-4 text-pretty text-base sm:text-lg leading-relaxed text-muted-foreground">
            Auth, streaming, persistence, error handling, and deploy ergonomics are implemented
            end-to-end—not slideware. Clone it, run Docker + two CLI commands, and explore.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </Container>
    </Section>
  );
}

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const Icon = feature.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={[
        "group relative overflow-hidden",
        "surface-card p-6",
        "transition-[transform,box-shadow,border-color] duration-300",
        "hover:-translate-y-0.5 hover:border-border-strong",
        "hover:shadow-[0_1px_0_0_hsl(var(--background)/0.6)_inset,0_0_0_1px_hsl(var(--border-strong)),0_18px_40px_-12px_hsl(var(--accent)/0.18)]",
      ].join(" ")}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-accent/10 blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative">
        <div className="grid size-10 place-items-center rounded-lg border border-border bg-card-muted text-accent">
          <Icon className="size-[18px]" />
        </div>
        <h3 className="mt-5 text-base font-semibold tracking-tight">
          {feature.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
}
