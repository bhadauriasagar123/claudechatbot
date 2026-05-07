"use client";

import * as React from "react";
import { Check, ChevronDown, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AVAILABLE_MODELS, findModel } from "@/lib/models";
import { cn } from "@/lib/utils";

interface ModelPickerProps {
  value: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
}

export function ModelPicker({ value, onChange, disabled }: ModelPickerProps) {
  const current = findModel(value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 pr-2 font-medium"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span>{current.label}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <DropdownMenuLabel>Model</DropdownMenuLabel>
        {AVAILABLE_MODELS.map((m) => {
          const isActive = m.id === value;
          return (
            <DropdownMenuItem
              key={m.id}
              onSelect={() => onChange(m.id)}
              className={cn(
                "flex-col items-start gap-0.5 py-2",
                isActive && "bg-card-muted",
              )}
            >
              <div className="flex w-full items-center gap-2">
                <span className="font-medium text-foreground">{m.label}</span>
                {m.badge ? (
                  <span className="rounded-full bg-accent/15 px-1.5 py-px text-[10px] font-medium uppercase tracking-wider text-accent">
                    {m.badge}
                  </span>
                ) : null}
                {isActive ? (
                  <Check className="ml-auto h-4 w-4 text-accent" />
                ) : null}
              </div>
              <p className="text-xs leading-tight text-muted-foreground">
                {m.description}
              </p>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
