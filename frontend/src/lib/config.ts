/**
 * Runtime configuration. All values are read at build time; for runtime config
 * use environment variables prefixed with NEXT_PUBLIC_ so they're inlined into
 * the client bundle.
 */
function trimTrailingSlash(s: string): string {
  return s.endsWith("/") ? s.slice(0, -1) : s;
}

export const config = {
  apiUrl: trimTrailingSlash(
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080",
  ),
} as const;
