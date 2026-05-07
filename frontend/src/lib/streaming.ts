import { ApiError } from "./api-client";
import type { ProblemDetails } from "@/types/api";

/**
 * Parse a `text/event-stream` Response body into a stream of `data:` payloads.
 *
 * Yields the raw payload string (without the `data: ` prefix). Stops cleanly
 * when the special `[DONE]` sentinel is received OR the body ends.
 */
export async function* readSse(
  response: Response,
  signal?: AbortSignal,
): AsyncGenerator<string, void, void> {
  if (!response.body) {
    throw new ApiError(0, "Response has no readable stream body.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  const onAbort = () => reader.cancel().catch(() => undefined);
  signal?.addEventListener("abort", onAbort);

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE messages are separated by blank lines (\n\n). Split on \n
      // and process complete lines, keeping the trailing partial in the buffer.
      let newlineIdx: number;
      while ((newlineIdx = buffer.indexOf("\n")) >= 0) {
        const rawLine = buffer.slice(0, newlineIdx).replace(/\r$/, "");
        buffer = buffer.slice(newlineIdx + 1);

        if (!rawLine) continue;
        if (rawLine.startsWith(":")) continue; // SSE comment / keep-alive
        if (!rawLine.startsWith("data:")) continue;

        const data = rawLine.slice(5).trimStart();
        if (data === "[DONE]") return;
        if (data) yield data;
      }
    }
  } finally {
    signal?.removeEventListener("abort", onAbort);
    try { reader.releaseLock(); } catch { /* lock already released */ }
  }
}

/**
 * Open an authenticated SSE stream by POSTing JSON.
 *
 * `EventSource` in browsers can't send `Authorization` headers or POST
 * bodies, so we use `fetch` + ReadableStream parsing instead.
 */
export async function openSseStream<TBody>(
  url: string,
  body: TBody,
  opts: {
    token?: string | null;
    signal?: AbortSignal;
    headers?: HeadersInit;
  } = {},
): Promise<Response> {
  const headers = new Headers(opts.headers);
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "text/event-stream");
  if (opts.token) headers.set("Authorization", `Bearer ${opts.token}`);

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: opts.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new ApiError(0, (err as Error)?.message ?? "Network error");
  }

  if (!res.ok) {
    const text = await res.text();
    const problem = safeParse<ProblemDetails>(text);
    throw new ApiError(
      res.status,
      problem?.detail ?? problem?.title ?? `Stream failed with status ${res.status}`,
      { errors: problem?.errors, problem: problem ?? undefined },
    );
  }

  return res;
}

function safeParse<T>(text: string): T | null {
  try { return JSON.parse(text) as T; } catch { return null; }
}
