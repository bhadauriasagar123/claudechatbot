import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: "sm" | "md" | "lg";
}

/**
 * Vertical section with generous, premium-SaaS whitespace.
 */
export function Section({
  className,
  spacing = "lg",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative",
        spacing === "sm" && "py-12 sm:py-16",
        spacing === "md" && "py-16 sm:py-24",
        spacing === "lg" && "py-24 sm:py-32",
        className,
      )}
      {...props}
    />
  );
}
