import * as React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex w-full resize-none rounded-lg border border-border bg-card-muted px-3.5 py-2.5 text-sm",
          "text-foreground placeholder:text-muted-foreground",
          "transition-[border,box-shadow,background-color] duration-150",
          "hover:border-border-strong",
          "focus:outline-none focus:border-accent/60 focus:bg-card focus:shadow-[0_0_0_4px_hsl(var(--accent)/0.18)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
