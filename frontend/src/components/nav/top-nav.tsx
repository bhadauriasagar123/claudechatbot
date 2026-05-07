"use client";

import Link from "next/link";
import { LogOut, Sparkles } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks";
import { cn } from "@/lib/utils";

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-[18px]"
      fill="currentColor"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.55 0-.27-.01-1-.01-1.97-3.2.7-3.88-1.37-3.88-1.37-.52-1.34-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.89-.39.98 0 1.97.13 2.89.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.13 0 .31.21.66.8.55 4.57-1.52 7.85-5.83 7.85-10.91C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const navItems = [
  { href: "#features", label: "Features" },
  { href: "#showcase", label: "Showcase" },
  { href: "#pricing", label: "Pricing" },
];

export function TopNav() {
  const { user, isAuthenticated, isHydrated, logout } = useAuth();

  const initial = (user?.displayName ?? user?.email ?? "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full",
        "border-b border-border/60",
        "surface-glass",
      )}
    >
      <Container size="wide">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
            aria-label="Home"
          >
            <span className="grid size-7 place-items-center rounded-md bg-foreground text-background shadow-sm">
              <Sparkles className="size-4" />
            </span>
            <span className="text-[15px]">Claude Chatbot</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm",
                  "text-muted-foreground transition-colors hover:text-foreground",
                  "hover:bg-card-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              asChild
              aria-label="GitHub"
              className="text-muted-foreground hover:text-foreground"
            >
              <a href="https://github.com" target="_blank" rel="noreferrer">
                <GithubIcon />
              </a>
            </Button>
            <ThemeToggle />

            {/*
              Render auth controls only after hydration to avoid SSR/CSR
              mismatch from the persisted Zustand state. While hydrating
              we leave a stable placeholder of the same width.
            */}
            {!isHydrated ? (
              <div className="ml-1 h-9 w-[164px]" aria-hidden="true" />
            ) : isAuthenticated ? (
              <>
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                  <Link href="/dashboard">Open app</Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="User menu"
                      className="ml-1 grid h-9 w-9 place-items-center rounded-full hover:bg-card-muted"
                    >
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-[11px]">
                          {initial}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="normal-case text-foreground">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {user?.displayName ?? "—"}
                        </span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {user?.email ?? ""}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => logout()}>
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm" className="ml-1">
                  <Link href="/register">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
