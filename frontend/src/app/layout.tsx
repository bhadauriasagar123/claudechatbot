import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Claude Chatbot — Portfolio AI chat",
    template: "%s · Claude Chatbot",
  },
  description:
    "Portfolio-ready AI chat: Next.js streaming UI, ASP.NET Core 9 API, PostgreSQL, JWT auth, OpenAI SSE — includes seeded demo conversations.",
  metadataBase: new URL("https://claude-chatbot.local"),
  openGraph: {
    type: "website",
    title: "Claude Chatbot — Portfolio AI chat reference",
    description:
      "Streaming GPT dashboard + Clean Architecture API + seeded Postgres demo data.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-background font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
