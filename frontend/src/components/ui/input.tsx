import * as React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-lg border border-border bg-card-muted px-3.5 py-2 text-sm",
          "text-foreground placeholder:text-muted-foreground",
          "transition-[border,box-shadow,background-color] duration-150",
          "hover:border-border-strong",
          "focus:outline-none focus:border-accent/60 focus:bg-card focus:shadow-[0_0_0_4px_hsl(var(--accent)/0.18)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          "aria-[invalid=true]:border-destructive/70 aria-[invalid=true]:focus:shadow-[0_0_0_4px_hsl(var(--destructive)/0.18)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
