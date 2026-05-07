import { config } from "./config";
import type { ApiResponse, ProblemDetails } from "@/types/api";

/**
 * Typed error thrown by the API client.
 * - `status` matches the HTTP status (or 0 for network errors).
 * - `errors` is the optional `errors[]` array from the backend's
 *   ApiResponse / ProblemDetails envelope.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly errors?: string[];
  readonly problem?: ProblemDetails;

  constructor(status: number, message: string, opts?: {
    errors?: string[];
    problem?: ProblemDetails;
  }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = opts?.errors;
    this.problem = opts?.problem;
  }

  get isNetwork(): boolean { return this.status === 0; }
  get isUnauthorized(): boolean { return this.status === 401; }
  get isForbidden(): boolean { return this.status === 403; }
  get isNotFound(): boolean { return this.status === 404; }
  get isValidation(): boolean { return this.status === 400; }
  get isServer(): boolean { return this.status >= 500; }
}

/**
 * 401 hook so a global auth store can react to expired sessions
 * without creating a circular dependency (api-client <-> auth-store).
 */
type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

/**
 * Token provider hook so the auth-store can supply the current bearer token.
 */
type TokenProvider = () => string | null;
let getToken: TokenProvider = () => null;
export function setTokenProvider(provider: TokenProvider) {
  getToken = provider;
}

export interface ApiFetchOptions<TBody = unknown> extends Omit<RequestInit, "body"> {
  /** JSON body — will be `JSON.stringify`'d and have `Content-Type` set. */
  json?: TBody;
  /** Raw body (Blob / FormData / string). Bypasses JSON serialisation. */
  body?: BodyInit;
  /** When true, returns the full ApiResponse envelope instead of unwrapping `data`. */
  raw?: boolean;
  /** Skip 401 redirect / logout handling for this call (e.g. login itself). */
  skipUnauthorizedHandler?: boolean;
}

/**
 * Core typed fetch wrapper.
 * - Joins `path` with `config.apiUrl`.
 * - Adds `Authorization: Bearer <token>` if available.
 * - Unwraps the standard `ApiResponse<T>` envelope.
 * - Throws `ApiError` for non-2xx responses with the backend's ProblemDetails attached.
 */
export async function apiFetch<T>(path: string, opts: ApiFetchOptions = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${config.apiUrl}${path}`;
  const headers = new Headers(opts.headers);

  let body = opts.body;
  if (opts.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(opts.json);
  }
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const token = getToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...opts, headers, body });
  } catch (err) {
    throw new ApiError(0, err instanceof Error ? err.message : "Network error");
  }

  if (res.status === 401 && !opts.skipUnauthorizedHandler) {
    onUnauthorized?.();
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const payload = text ? safeParse(text) : null;

  if (!res.ok) {
    const problem = payload as ProblemDetails | null;
    const message =
      problem?.detail ??
      problem?.title ??
      `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message, {
      errors: problem?.errors,
      problem: problem ?? undefined,
    });
  }

  if (opts.raw) {
    return payload as T;
  }

  // The backend wraps successful responses in `ApiResponse<T>`.
  // Some endpoints (e.g. 204, raw streams) won't — fall back to the payload.
  if (isApiResponse(payload)) {
    if (!payload.success) {
      throw new ApiError(res.status, payload.message ?? "Request failed", {
        errors: payload.errors ?? undefined,
      });
    }
    return payload.data as T;
  }

  return payload as T;
}

/** Convenience helpers. */
export const api = {
  get:    <T>(path: string, opts?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "GET" }),
  post:   <T, B = unknown>(path: string, json?: B, opts?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "POST", json }),
  put:    <T, B = unknown>(path: string, json?: B, opts?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "PUT", json }),
  patch:  <T, B = unknown>(path: string, json?: B, opts?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "PATCH", json }),
  delete: <T = void>(path: string, opts?: ApiFetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "DELETE" }),
};

function safeParse(text: string): unknown {
  try { return JSON.parse(text); } catch { return text; }
}

function isApiResponse(v: unknown): v is ApiResponse<unknown> {
  return (
    typeof v === "object" &&
    v !== null &&
    "success" in v &&
    typeof (v as { success: unknown }).success === "boolean"
  );
}
