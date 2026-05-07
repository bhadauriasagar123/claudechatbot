"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "whitespace-nowrap rounded-lg font-medium",
    "transition-[background,box-shadow,transform,color] duration-200",
    "outline-none disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4",
    "select-none active:scale-[0.98]",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "bg-foreground text-background",
          "hover:bg-foreground/90",
          "shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_1px_2px_0_rgba(0,0,0,0.08)]",
        ].join(" "),
        accent: [
          "bg-accent text-accent-foreground",
          "hover:bg-accent/90",
          "shadow-[0_0_0_1px_hsl(var(--accent)/0.5),0_1px_2px_0_rgba(0,0,0,0.1)]",
          "hover:shadow-[0_0_0_1px_hsl(var(--accent)/0.8),0_4px_12px_-2px_hsl(var(--accent)/0.4)]",
        ].join(" "),
        outline: [
          "bg-transparent text-foreground",
          "border border-border hover:border-border-strong",
          "hover:bg-card-muted",
        ].join(" "),
        ghost: [
          "bg-transparent text-muted-foreground hover:text-foreground",
          "hover:bg-card-muted",
        ].join(" "),
        link: [
          "bg-transparent text-foreground underline-offset-4 hover:underline px-0",
        ].join(" "),
        destructive: [
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        ].join(" "),
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-[0.95rem]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
