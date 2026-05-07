"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

const EXAMPLE_PROMPTS: Array<{ title: string; description: string; prompt: string }> = [
  {
    title: "Explain a concept",
    description: "Get a clear breakdown of any topic.",
    prompt: "Explain how OAuth 2.0 works to a junior developer.",
  },
  {
    title: "Draft a message",
    description: "Polished writing in seconds.",
    prompt: "Draft a polite follow-up email to a customer who hasn't replied in two weeks.",
  },
  {
    title: "Code review",
    description: "Spot bugs and suggest improvements.",
    prompt: "Review this TypeScript function and suggest improvements:\n\n```\n\n```",
  },
  {
    title: "Brainstorm ideas",
    description: "Unblock yourself fast.",
    prompt: "Give me 10 creative product names for a developer-focused AI tool.",
  },
];

interface EmptyStateProps {
  onPick?: (prompt: string) => void;
}

export function EmptyState({ onPick }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center animate-fade-in-up">
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/30">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">
        How can I help you today?
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground text-balance">
        Ask anything. Streamed responses, markdown formatting, and your full chat history are
        all here.
      </p>

      <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p.title}
            type="button"
            onClick={() => onPick?.(p.prompt)}
            className="group rounded-xl border border-border bg-card px-4 py-3 text-left transition-[border,background] duration-150 hover:border-border-strong hover:bg-card-muted"
          >
            <p className="text-sm font-medium text-foreground">{p.title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
