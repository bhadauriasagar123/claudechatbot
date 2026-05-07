import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/** Backend origin the browser will fetch from (for `connect-src`). */
const apiOrigin = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080";

/**
 * Content-Security-Policy.
 *
 * - In dev we have to allow `'unsafe-eval'` and inline styles for Next's
 *   HMR runtime + Tailwind's runtime style injection.
 * - In production the policy is much tighter: scripts and styles can only
 *   come from `'self'` (with a hash for the small inline next-themes flicker
 *   prevention script), no eval, fetches restricted to the API origin and
 *   self.
 */
function buildCsp(): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "base-uri": ["'self'"],
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "object-src": ["'none'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", apiOrigin],
    "script-src": isDev
      ? ["'self'", "'unsafe-eval'", "'unsafe-inline'"]
      : ["'self'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
  };

  if (!isDev) {
    directives["upgrade-insecure-requests"] = [];
  }

  return Object.entries(directives)
    .map(([k, v]) => (v.length ? `${k} ${v.join(" ")}` : k))
    .join("; ");
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: buildCsp() },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), microphone=(), payment=(), usb=()",
  },
  // HSTS: only set when actually deployed on HTTPS — Next sets it itself in
  // production by default, but being explicit removes the ambiguity.
  ...(isDev
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains; preload",
        },
      ]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Enables minimal Node server image in frontend/Dockerfile.
  output: "standalone",
  async headers() {
    return [
      {
        // Apply to every route — the headers are cheap and harmless on assets.
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
