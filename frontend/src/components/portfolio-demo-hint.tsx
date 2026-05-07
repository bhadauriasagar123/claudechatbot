"use client";

/**
 * Optional banner for portfolio reviewers. Enable with:
 *   NEXT_PUBLIC_SHOW_PORTFOLIO_DEMO=true
 * in `.env.local` (never enable on a real production deployment).
 */
export function PortfolioDemoHint() {
  if (process.env.NEXT_PUBLIC_SHOW_PORTFOLIO_DEMO !== "true") {
    return null;
  }

  return (
    <div className="rounded-xl border border-accent/25 bg-accent/5 px-4 py-3 text-left text-sm text-muted-foreground">
      <p className="font-medium text-foreground">Portfolio demo account</p>
      <p className="mt-1 font-mono text-xs leading-relaxed">
        <span className="text-muted-foreground">Email </span>
        demo@portfolio.demo
        <br />
        <span className="text-muted-foreground">Password </span>
        DemoPass123
      </p>
      <p className="mt-2 text-xs">
        Seeded after Postgres starts — see{" "}
        <code className="rounded bg-card-muted px-1 py-0.5 text-[11px]">PortfolioDemo</code>{" "}
        in the README.
      </p>
    </div>
  );
}
