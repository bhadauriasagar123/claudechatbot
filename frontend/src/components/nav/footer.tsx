import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";

const groups = [
  {
    title: "Product",
    links: [
      { href: "#features", label: "Features" },
      { href: "#pricing", label: "Pricing" },
      { href: "/dashboard", label: "Open app" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "#", label: "Documentation" },
      { href: "#", label: "API reference" },
      { href: "#", label: "Changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#", label: "About" },
      { href: "#", label: "Privacy" },
      { href: "#", label: "Terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 mt-16">
      <Container size="wide">
        <div className="grid gap-10 py-16 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="grid size-7 place-items-center rounded-md bg-foreground text-background">
                <Sparkles className="size-4" />
              </span>
              <span className="text-[15px] tracking-tight">Claude Chatbot</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A portfolio-grade AI chat reference: Next.js + ASP.NET Core + PostgreSQL
              with streaming, seeded demo data, and production-minded hardening.
            </p>
          </div>
          {groups.map((g) => (
            <div key={g.title} className="text-sm">
              <h4 className="font-medium text-foreground">{g.title}</h4>
              <ul className="mt-3 space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="space-y-1.5 border-t border-border/60 py-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Claude Chatbot. All rights reserved.</p>
          <p className="text-[11px] tracking-wide text-muted-foreground/90">
            DEVELOPED BY SAGAR BHADAURIA
          </p>
        </div>
      </Container>
    </footer>
  );
}
