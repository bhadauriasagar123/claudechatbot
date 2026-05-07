/**
 * Mirrors ClaudeChatbot.Application.DTOs.Common.ApiResponse<T>
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string | null;
  errors?: string[] | null;
}

/**
 * Mirrors ClaudeChatbot.Application.DTOs.Common.PagedResult<T>
 */
export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

/**
 * RFC 7807 ProblemDetails as emitted by ExceptionHandlingMiddleware.
 */
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: string[];
  stackTrace?: string;
  [key: string]: unknown;
}
