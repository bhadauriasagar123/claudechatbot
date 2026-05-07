import { api } from "../api-client";
import type { PagedResult } from "@/types/api";
import type {
  ConversationDetailDto,
  ConversationDto,
  CreateConversationRequest,
  UpdateConversationRequest,
} from "@/types/conversations";

export const conversationsApi = {
  list: (page = 1, pageSize = 20) =>
    api.get<PagedResult<ConversationDto>>(
      `/api/conversations?page=${page}&pageSize=${pageSize}`,
    ),

  getById: (id: string) =>
    api.get<ConversationDetailDto>(`/api/conversations/${id}`),

  create: (req: CreateConversationRequest) =>
    api.post<ConversationDto, CreateConversationRequest>("/api/conversations", req),

  update: (id: string, req: UpdateConversationRequest) =>
    api.put<ConversationDto, UpdateConversationRequest>(
      `/api/conversations/${id}`,
      req,
    ),

  remove: (id: string) =>
    api.delete<void>(`/api/conversations/${id}`),
};
