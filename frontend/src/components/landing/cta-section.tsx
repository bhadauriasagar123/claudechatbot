"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <Section spacing="md" id="pricing">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl border border-border bg-card p-10 sm:p-16 text-center"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-conic-accent opacity-40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[1px] w-1/2 bg-gradient-to-r from-transparent via-accent/60 to-transparent"
          />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight">
              Ready for your portfolio README — and your next interview story.
            </h2>
            <p className="mt-4 text-pretty text-base sm:text-lg leading-relaxed text-muted-foreground">
              Seed data ships with the API. Capture screenshots into{" "}
              <code className="rounded-md bg-card-muted px-1.5 py-0.5 text-xs">/screenshots</code>, drop your OpenAI key, and you have a credible demo in under fifteen minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" variant="accent">
                <Link href="/register">
                  Create an account <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/dashboard">Open the app</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
