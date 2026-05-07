"use client";

import * as React from "react";
import { ArrowUp, Square } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_HEIGHT_PX = 240;

interface ChatInputProps {
  onSubmit: (content: string) => void;
  onCancel?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSubmit,
  onCancel,
  isStreaming,
  disabled,
  placeholder = "Message the assistant…",
}: ChatInputProps) {
  const [value, setValue] = React.useState("");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const autoSize = React.useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT_PX)}px`;
  }, []);

  React.useEffect(() => {
    autoSize();
  }, [value, autoSize]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue("");
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-3xl px-4 py-4 sm:px-6 sm:py-5">
        <div
          className={cn(
            "group relative flex items-end gap-2 rounded-2xl border border-border bg-card-muted/60 p-2 pl-4",
            "shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.25)]",
            "transition-[border,box-shadow] duration-150",
            "focus-within:border-accent/50 focus-within:shadow-[0_0_0_4px_hsl(var(--accent)/0.12),0_8px_24px_-12px_rgba(0,0,0,0.25)]",
            disabled && "opacity-60",
          )}
        >
          <Textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="flex-1 border-0 bg-transparent p-0 leading-7 shadow-none focus:bg-transparent focus:shadow-none hover:border-0"
            style={{ maxHeight: `${MAX_HEIGHT_PX}px` }}
          />

          {isStreaming ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onCancel}
              aria-label="Stop generating"
              className="h-9 w-9 shrink-0 rounded-xl"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="accent"
              size="icon"
              onClick={handleSubmit}
              disabled={!value.trim() || disabled}
              aria-label="Send message"
              className="h-9 w-9 shrink-0 rounded-xl"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Press <kbd className="rounded bg-card-muted px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd> to send,{" "}
          <kbd className="rounded bg-card-muted px-1.5 py-0.5 font-mono text-[10px]">Shift</kbd> +{" "}
          <kbd className="rounded bg-card-muted px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd> for a new line.
        </p>
      </div>
    </div>
  );
}
