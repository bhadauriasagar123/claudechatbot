"use client";

import { useTheme } from "next-themes";
import { MoonStar, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="text-muted-foreground hover:text-foreground"
    >
      <Sun className="hidden size-[18px] dark:block" />
      <MoonStar className="block size-[18px] dark:hidden" />
    </Button>
  );
}
