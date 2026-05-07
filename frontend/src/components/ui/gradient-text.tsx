import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Gradient-filled text used in display headlines (Stripe / Linear style).
 */
export function GradientText({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "bg-clip-text text-transparent",
        "bg-gradient-to-br from-foreground via-foreground to-foreground/60",
        "dark:from-white dark:via-white dark:to-white/60",
        className,
      )}
      {...props}
    />
  );
}
