"use client";

import * as React from "react";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/components/theme-provider";

// Side-effectful import: registers the api-client token provider + 401 handler.
// Importing the module is enough — we don't need to use any export here.
import "@/store/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Toaster position="top-right" theme="system" richColors closeButton />
    </ThemeProvider>
  );
}
